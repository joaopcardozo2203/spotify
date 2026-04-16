// Player de Música
class MusicPlayer {
    constructor() {
        this.audio = new Audio();
        this.currentSong = null;
        this.currentArtist = null;
        this.isPlaying = false;
        this.playlist = [];
        this.currentIndex = -1;
        
        this.init();
    }
    
    init() {
        // Elementos do DOM
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.volumeBtn = document.getElementById('volumeBtn');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.progressFill = document.getElementById('progressFill');
        this.progressBar = document.querySelector('.progress-bar');
        this.currentTimeSpan = document.getElementById('currentTime');
        this.totalTimeSpan = document.getElementById('totalTime');
        this.currentSongSpan = document.getElementById('currentSong');
        this.currentArtistSpan = document.getElementById('currentArtist');
        
        // Configurar volume inicial
        this.audio.volume = 0.7;
        this.volumeSlider.value = 70;
        
        // Eventos do player
        this.setupEvents();
        
        // Configurar cards
        this.setupCards();
        
        // Configurar outros eventos
        this.setupOtherEvents();
    }
    
    setupEvents() {
        // Botões do player
        this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        this.prevBtn.addEventListener('click', () => this.previous());
        this.nextBtn.addEventListener('click', () => this.next());
        this.volumeBtn.addEventListener('click', () => this.toggleMute());
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));
        
        // Eventos do áudio
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('loadedmetadata', () => this.updateTotalTime());
        this.audio.addEventListener('ended', () => this.next());
        
        // Clique na barra de progresso
        this.progressBar.addEventListener('click', (e) => this.seek(e));
    }
    
    setupCards() {
        // Álbuns
        document.querySelectorAll('.album-card').forEach(card => {
            card.addEventListener('click', () => {
                const songUrl = card.dataset.song;
                const songName = card.dataset.songName || card.querySelector('.album-name')?.textContent;
                const artist = card.querySelector('.album-artist')?.textContent;
                
                if (songUrl) {
                    this.playSong(songUrl, songName, artist);
                    this.highlightPlayingCard(card, 'album');
                }
            });
        });
        
        // Artistas
        document.querySelectorAll('.artist-card').forEach(card => {
            card.addEventListener('click', () => {
                const songUrl = card.dataset.song;
                const artist = card.dataset.artist;
                const songName = `${artist} - Música Popular`;
                
                if (songUrl) {
                    this.playSong(songUrl, songName, artist);
                    this.highlightPlayingCard(card, 'artist');
                }
            });
        });
    }
    
    setupOtherEvents() {
        // Botão Criar Playlist
        const createBtn = document.getElementById('createPlaylistBtn');
        if (createBtn) {
            createBtn.addEventListener('click', () => {
                this.showToast('✨ Nova playlist criada! Adicione suas músicas favoritas.');
            });
        }
        
        // Link Explore Podcast
        const exploreLink = document.getElementById('explorePodcast');
        if (exploreLink) {
            exploreLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.showToast('🎙️ Em breve: novos episódios de podcasts!');
            });
        }
        
        // Footer links
        document.querySelectorAll('.footer-links a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.showToast(`🔗 ${link.textContent} - Em desenvolvimento`);
            });
        });
        
        // Language selector
        const langSelector = document.querySelector('.language-selector');
        if (langSelector) {
            langSelector.addEventListener('click', () => {
                this.showToast('🌐 Opções de idioma em breve');
            });
        }
    }
    
    playSong(url, name, artist) {
        // Parar música atual se estiver tocando
        if (this.isPlaying) {
            this.audio.pause();
        }
        
        this.audio.src = url;
        this.currentSong = name;
        this.currentArtist = artist || 'Artista';
        
        // Atualizar UI
        this.currentSongSpan.textContent = name;
        this.currentArtistSpan.textContent = artist || 'Artista';
        
        // Carregar e tocar
        this.audio.load();
        this.audio.play().catch(error => {
            console.log('Erro ao reproduzir:', error);
            this.showToast('⚠️ Clique no play para reproduzir (política de autoplay do navegador)');
        });
        
        this.isPlaying = true;
        this.updatePlayPauseButton();
        
        this.showToast(`🎵 Tocando: ${name}`);
    }
    
    togglePlayPause() {
        if (!this.audio.src) {
            this.showToast('🎵 Selecione uma música para tocar');
            return;
        }
        
        if (this.isPlaying) {
            this.audio.pause();
            this.isPlaying = false;
        } else {
            this.audio.play();
            this.isPlaying = true;
        }
        
        this.updatePlayPauseButton();
    }
    
    updatePlayPauseButton() {
        if (this.playPauseBtn) {
            this.playPauseBtn.textContent = this.isPlaying ? '⏸️' : '▶️';
        }
    }
    
    updateProgress() {
        if (this.audio.duration) {
            const percent = (this.audio.currentTime / this.audio.duration) * 100;
            this.progressFill.style.width = `${percent}%`;
            
            // Atualizar tempo atual
            this.currentTimeSpan.textContent = this.formatTime(this.audio.currentTime);
        }
    }
    
    updateTotalTime() {
        if (this.audio.duration) {
            this.totalTimeSpan.textContent = this.formatTime(this.audio.duration);
        }
    }
    
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    
    seek(event) {
        if (this.audio.duration) {
            const rect = this.progressBar.getBoundingClientRect();
            const percent = (event.clientX - rect.left) / rect.width;
            this.audio.currentTime = percent * this.audio.duration;
        }
    }
    
    setVolume(value) {
        const volume = value / 100;
        this.audio.volume = volume;
        this.updateVolumeIcon(volume);
    }
    
    toggleMute() {
        if (this.audio.volume > 0) {
            this.lastVolume = this.audio.volume;
            this.audio.volume = 0;
            this.volumeSlider.value = 0;
            this.volumeBtn.textContent = '🔇';
        } else {
            this.audio.volume = this.lastVolume || 0.7;
            this.volumeSlider.value = (this.lastVolume || 0.7) * 100;
            this.updateVolumeIcon(this.audio.volume);
        }
    }
    
    updateVolumeIcon(volume) {
        if (volume === 0) {
            this.volumeBtn.textContent = '🔇';
        } else if (volume < 0.5) {
            this.volumeBtn.textContent = '🔉';
        } else {
            this.volumeBtn.textContent = '🔊';
        }
    }
    
    previous() {
        // Para demonstração, apenas reinicia a música atual
        if (this.audio.currentTime > 3) {
            this.audio.currentTime = 0;
        } else {
            this.showToast('⏮️ Música anterior (demo)');
        }
    }
    
    next() {
        // Para demonstração, apenas recarrega
        if (this.audio.src) {
            this.audio.currentTime = 0;
            this.showToast('⏭️ Próxima música (demo)');
        }
    }
    
    highlightPlayingCard(card, type) {
        // Remover destaque de todos os cards
        document.querySelectorAll('.album-card, .artist-card').forEach(c => {
            c.classList.remove('playing');
        });
        
        // Adicionar destaque ao card atual
        card.classList.add('playing');
    }
    
    showToast(message) {
        const existingToast = document.querySelector('.toast-message');
        if (existingToast) existingToast.remove();
        
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => toast.remove(), 3000);
    }
}

// Inicializar o player quando o DOM carregar
document.addEventListener('DOMContentLoaded', () => {
    new MusicPlayer();
});