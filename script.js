document.addEventListener('DOMContentLoaded', () => {
    const albumNameInput = document.getElementById('albumName');
    const albumAverageSpan = document.getElementById('albumAverage');
    const albumCoverInput = document.getElementById('albumCover');
    const coverPreview = document.getElementById('coverPreview');
    const songsListDiv = document.getElementById('songsList');
    const addSongButton = document.getElementById('addSong');
    const generateReviewButton = document.getElementById('generateReview');
    const reviewOutputDiv = document.getElementById('reviewOutput');
    const outputCover = document.getElementById('outputCover');
    const outputAlbumName = document.getElementById('outputAlbumName');
    const outputAlbumAverage = document.getElementById('outputAlbumAverage');
    const outputSongsList = document.getElementById('outputSongsList');
    const downloadImageButton = document.getElementById('downloadImage'); // Novo botão

    let songCount = 0;
    const initialSongCount = 7;
    const colorThief = new ColorThief(); // Inicializa ColorThief

    // Função para calcular e exibir a média das notas
    const calculateAverage = () => {
        let totalNotes = 0;
        let validNotesCount = 0;
        document.querySelectorAll('.song-note').forEach(input => {
            const note = parseFloat(input.value);
            // Garante que a nota esteja entre 1 e 5
            if (!isNaN(note) && note >= 1 && note <= 5) {
                totalNotes += note;
                validNotesCount++;
            }
        });
        if (validNotesCount > 0) {
            const average = (totalNotes / validNotesCount).toFixed(2);
            albumAverageSpan.textContent = average;
        } else {
            albumAverageSpan.textContent = '--';
        }
    };

    // Função para adicionar uma nova linha de música
    const addSongRow = () => {
        songCount++;
        const songItem = document.createElement('div');
        songItem.classList.add('song-item');
        songItem.dataset.id = songCount;

        songItem.innerHTML = `
            <label for="songName-${songCount}">Música ${songCount}:</label>
            <input type="text" id="songName-${songCount}" class="song-name" placeholder="Nome da Música">
            <label for="songNote-${songCount}">Nota:</label>
            <input type="number" id="songNote-${songCount}" class="song-note" min="1" max="5" step="0.5" value="3">
            <button class="remove-song">Remover</button>
        `;

        songsListDiv.appendChild(songItem);

        songItem.querySelector('.remove-song').addEventListener('click', () => {
            songItem.remove();
            calculateAverage();
        });

        songItem.querySelector('.song-note').addEventListener('input', calculateAverage);
    };

    // Adiciona as 7 caixas iniciais de música
    for (let i = 0; i < initialSongCount; i++) {
        addSongRow();
    }

    // Event listener para o botão "Adicionar Música"
    addSongButton.addEventListener('click', addSongRow);

    // Prévia da capa do álbum e extração de cor (adaptado para o ColorThief)
    albumCoverInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                coverPreview.src = e.target.result;
                coverPreview.style.display = 'block';

                // Garante que a imagem esteja carregada antes de tentar extrair a cor
                coverPreview.onload = () => {
                    try {
                        const dominantColor = colorThief.getColor(coverPreview, 10); // Qualidade de 10
                        // Define uma variável CSS para a cor do gradiente
                        document.documentElement.style.setProperty('--gradient-start-color', `rgb(${dominantColor[0]}, ${dominantColor[1]}, ${dominantColor[2]})`);
                    } catch (error) {
                        console.error("Erro ao extrair cor da imagem:", error);
                        document.documentElement.style.setProperty('--gradient-start-color', '#333'); // Cor padrão em caso de erro
                    }
                };
            };
            reader.readAsDataURL(file);
        } else {
            coverPreview.src = '#';
            coverPreview.style.display = 'none';
            document.documentElement.style.setProperty('--gradient-start-color', '#333'); // Reseta para cor padrão
        }
    });

    // Event listener para recalcular a média ao carregar a página e ao alterar notas
    document.querySelectorAll('.song-note').forEach(input => {
        input.addEventListener('input', calculateAverage);
    });
    calculateAverage(); // Chama ao carregar a página para inicializar a média

    // Event listener para gerar a análise
    generateReviewButton.addEventListener('click', () => {
        const albumName = albumNameInput.value.trim();
        const albumAverage = albumAverageSpan.textContent;
        const coverSrc = coverPreview.src;

        if (!albumName) {
            alert('Por favor, digite o nome do álbum.');
            return;
        }

        if (coverSrc === '#' || coverPreview.style.display === 'none') {
            alert('Por favor, adicione uma capa para o álbum.');
            return;
        }

        outputAlbumName.textContent = albumName;
        outputAlbumAverage.textContent = albumAverage;

        outputCover.src = coverSrc;

        outputSongsList.innerHTML = ''; // Limpa a lista anterior

        document.querySelectorAll('.song-item').forEach(songItem => {
            const songName = songItem.querySelector('.song-name').value.trim();
            const songNote = songItem.querySelector('.song-note').value;

            if (songName && songNote) {
                const listItem = document.createElement('li');
                listItem.innerHTML = `<span>${songName}</span> <span>${songNote}</span>`;
                outputSongsList.appendChild(listItem);
            }
        });

        reviewOutputDiv.style.display = 'flex';
        
        reviewOutputDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Event listener para o novo botão de download de imagem
    downloadImageButton.addEventListener('click', () => {
        html2canvas(reviewOutputDiv, {
            scale: 2, // Aumenta a resolução da imagem para melhor qualidade
            useCORS: true,
            allowTaint: true,
            ignoreElements: (element) => element.id === 'downloadImage' // Ignora o botão de download na captura
        }).then(canvas => {
            const link = document.createElement('a');
            link.download = `${outputAlbumName.textContent.replace(/ /g, '_')}_analise.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        });
    });
});