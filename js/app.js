
document.addEventListener('DOMContentLoaded', function () {
  // Sample playlist data
  const playlist = [
    {
      id: 1,
      title: "Hukum ",
      artist: "Luna Park",
      src: "/audio/Hukum Video (Hindi) -  Rajini The Jailer    Superstar Rajinikanth  Sun Pictures  Anirudh  Nelson.mp3",
      cover: "/Image/hukum-jailer.jpg",
      duration: "3:24"
    },
    {
      id: 2,
      title: "I Am The Danger",
      artist: "Jazz Ensemble",
      src: "/audio/I Am The Danger -Lyric Video Coolie Superstar Rajinikanth Nagarjuna Lokesh AnirudhSun Pictures.mp3",
      cover: "/Image/I-Am-The-Danger-Coolie.jpg",
      duration: "3:32"
    },
    {
      id: 3,
      title: "Saiyaara",
      artist: "Metro Beats",
      src: "/audio/Saiyaara Title Song  Ahaan Panday, Aneet Padda  Tanishk Bagchi, Faheem A, Arslan N  Irshad Kamil.mp3",
      cover: "/Image/Saiyaara.png",
      duration: "4:08"
    },
    {
      id: 4,
      title: "Monica ",
      artist: "Nature Sounds",
      src: "/audio/Monica - Lyric Video COOLIE  Superstar Rajinikanth  Sun Pictures  Lokesh  Anirudh  Pooja Hegde.mp3",
      cover: "/Image/Monica.jpg",
      duration: "3:34"
    },
    {
      id: 5,
      title: "Rainbow Laila",
      artist: "Calm Seas",
      src: "/audio/Rainbow Laila  sambalpuri song  Akash Austin  Lakita Dr Prince Pritam Monisha Das Jun presents.mp3",
      cover: "/Image/Rainbow.png",
      duration: "2:15"
    }
  ];

  // Player state
  let currentTrackIndex = 0;
  let isPlaying = false;
  let isShuffle = false;
  let isRepeat = false;
  let audio = new Audio();
  let volume = 0.7;
  let isMuted = false;
  let previousVolume = 0.7;
  let isLiked = false;
  let showLyrics = false;

  // DOM elements
  const playPauseBtn = document.getElementById('play-pause');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const volumeSlider = document.getElementById('volume-slider');
  const volumeIcon = document.getElementById('volume-icon');
  const progressBar = document.getElementById('progress-bar');
  const progress = document.getElementById('progress');
  const currentTimeEl = document.getElementById('current-time');
  const durationEl = document.getElementById('duration');
  const songTitle = document.getElementById('song-title');
  const songArtist = document.getElementById('song-artist');
  const cover = document.getElementById('cover');
  const repeatBtn = document.getElementById('repeat-btn');
  const shuffleBtn = document.getElementById('shuffle-btn');
  const themeToggle = document.getElementById('theme-toggle');
  const closePlaylist = document.getElementById('close-playlist');
  const menuToggle = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('sidebar');
  const playlistContainer = document.getElementById('playlist');
  const likeBtn = document.getElementById('like-btn');
  const lyricsBtn = document.getElementById('lyrics-btn');
  const visualizerBars = document.querySelectorAll('.visualizer-bar');

  // Initialize player
  function initPlayer() {
    loadTrack(currentTrackIndex);
    audio.volume = volume;
    volumeSlider.value = volume;

    // Render playlist
    renderPlaylist();

    // Event listeners
    playPauseBtn.addEventListener('click', togglePlayPause);
    prevBtn.addEventListener('click', playPrevious);
    nextBtn.addEventListener('click', playNext);
    volumeSlider.addEventListener('input', updateVolume);
    volumeIcon.addEventListener('click', toggleMute);
    progressBar.addEventListener('click', seek);
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleTrackEnd);
    audio.addEventListener('loadedmetadata', updateDuration);
    repeatBtn.addEventListener('click', toggleRepeat);
    shuffleBtn.addEventListener('click', toggleShuffle);
    themeToggle.addEventListener('click', toggleTheme);
    closePlaylist.addEventListener('click', hideSidebar);
    menuToggle.addEventListener('click', toggleSidebar);
    likeBtn.addEventListener('click', toggleLike);
    lyricsBtn.addEventListener('click', toggleLyrics);

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyPress);
  }

  // Load track
  function loadTrack(index) {
    audio.src = playlist[index].src;
    audio.load();
    songTitle.textContent = playlist[index].title;
    songArtist.textContent = playlist[index].artist;
    cover.src = playlist[index].cover;
    document.querySelector('.background-art').style.backgroundImage = `url(${playlist[index].cover})`;

    // Update active track in playlist
    const playlistItems = document.querySelectorAll('.playlist-item');
    playlistItems.forEach((item, i) => {
      if (i === index) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Reset like status for new track
    isLiked = false;
    likeBtn.innerHTML = '<i class="far fa-heart"></i>';
    likeBtn.style.color = '';
  }

  // Toggle play/pause
  function togglePlayPause() {
    if (isPlaying) {
      pauseAudio();
    } else {
      playAudio();
    }
  }

  // Play audio
  function playAudio() {
    audio.play();
    isPlaying = true;
    playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
    playPauseBtn.setAttribute('title', 'Pause');

    // Start visualizer animation
    visualizerBars.forEach(bar => {
      bar.style.animationPlayState = 'running';
    });
  }

  // Pause audio
  function pauseAudio() {
    audio.pause();
    isPlaying = false;
    playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
    playPauseBtn.setAttribute('title', 'Play');

    // Pause visualizer animation
    visualizerBars.forEach(bar => {
      bar.style.animationPlayState = 'paused';
    });
  }

  // Play next track
  function playNext() {
    if (isShuffle) {
      playRandom();
    } else {
      currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
    }
    loadTrack(currentTrackIndex);
    playAudio();
  }

  // Play previous track
  function playPrevious() {
    if (audio.currentTime > 3) {
      // If more than 3 seconds have passed, restart current track
      audio.currentTime = 0;
    } else {
      // Otherwise, go to previous track
      currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
      loadTrack(currentTrackIndex);
    }
    playAudio();
  }

  // Play random track
  function playRandom() {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * playlist.length);
    } while (newIndex === currentTrackIndex && playlist.length > 1);

    currentTrackIndex = newIndex;
  }

  // Update volume
  function updateVolume() {
    volume = volumeSlider.value;
    audio.volume = volume;

    // Update volume icon
    updateVolumeIcon();

    // If volume is set to 0, toggle mute
    if (volume == 0) {
      isMuted = true;
    } else {
      isMuted = false;
    }
  }

  // Toggle mute
  function toggleMute() {
    isMuted = !isMuted;

    if (isMuted) {
      previousVolume = audio.volume;
      audio.volume = 0;
      volumeSlider.value = 0;
    } else {
      audio.volume = previousVolume;
      volumeSlider.value = previousVolume;
    }

    updateVolumeIcon();
  }

  // Update volume icon based on volume level
  function updateVolumeIcon() {
    const volumeIconElement = document.querySelector('#volume-icon i');

    if (isMuted || audio.volume == 0) {
      volumeIconElement.className = 'fas fa-volume-mute';
      volumeIconElement.parentNode.setAttribute('title', 'Unmute');
    } else if (audio.volume < 0.4) {
      volumeIconElement.className = 'fas fa-volume-down';
      volumeIconElement.parentNode.setAttribute('title', 'Mute');
    } else {
      volumeIconElement.className = 'fas fa-volume-up';
      volumeIconElement.parentNode.setAttribute('title', 'Mute');
    }
  }

  // Update progress bar
  function updateProgress() {
    const { currentTime, duration } = audio;
    const progressPercent = (currentTime / duration) * 100;
    progress.style.width = `${progressPercent}%`;

    // Update progress handle position
    const handle = document.querySelector('.progress-handle');
    handle.style.left = `${progressPercent}%`;

    // Update time display
    currentTimeEl.textContent = formatTime(currentTime);
  }

  // Update duration display
  function updateDuration() {
    durationEl.textContent = formatTime(audio.duration);
  }

  // Format time (seconds to mm:ss)
  function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
  }

  // Seek through audio
  function seek(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;

    audio.currentTime = (clickX / width) * duration;
  }

  // Handle track end
  function handleTrackEnd() {
    if (isRepeat) {
      // Repeat current track
      audio.currentTime = 0;
      playAudio();
    } else {
      // Play next track
      playNext();
    }
  }

  // Toggle repeat mode
  function toggleRepeat() {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle('active', isRepeat);

    if (isRepeat) {
      repeatBtn.setAttribute('title', 'Disable Repeat');
    } else {
      repeatBtn.setAttribute('title', 'Enable Repeat');
    }
  }

  // Toggle shuffle mode
  function toggleShuffle() {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('active', isShuffle);

    if (isShuffle) {
      shuffleBtn.setAttribute('title', 'Disable Shuffle');
    } else {
      shuffleBtn.setAttribute('title', 'Enable Shuffle');
    }
  }

  // Toggle theme
  function toggleTheme() {
    const body = document.body;
    const themeIcon = themeToggle.querySelector('i');

    if (body.classList.contains('light-theme')) {
      body.classList.remove('light-theme');
      themeIcon.className = 'fas fa-moon';
      themeToggle.setAttribute('title', 'Switch to Light Theme');
    } else {
      body.classList.add('light-theme');
      themeIcon.className = 'fas fa-sun';
      themeToggle.setAttribute('title', 'Switch to Dark Theme');
    }
  }

  // Toggle sidebar on mobile
  function toggleSidebar() {
    sidebar.classList.toggle('show');
  }

  // Hide sidebar
  function hideSidebar() {
    sidebar.classList.remove('show');
  }

  // Toggle like status
  function toggleLike() {
    isLiked = !isLiked;
    if (isLiked) {
      likeBtn.innerHTML = '<i class="fas fa-heart"></i>';
      likeBtn.style.color = 'var(--accent-color)';
    } else {
      likeBtn.innerHTML = '<i class="far fa-heart"></i>';
      likeBtn.style.color = '';
    }
  }

  // Toggle lyrics display
  function toggleLyrics() {
    showLyrics = !showLyrics;
    lyricsBtn.classList.toggle('active', showLyrics);

    if (showLyrics) {
      lyricsContainer.style.display = 'block';
    } else {
      lyricsContainer.style.display = 'none';
    }
  }

  // Render playlist
  function renderPlaylist() {
    playlistContainer.innerHTML = '';

    playlist.forEach((track, index) => {
      const item = document.createElement('div');
      item.className = `playlist-item ${index === currentTrackIndex ? 'active' : ''}`;
      item.innerHTML = `
                        <div class="playlist-item-img">
                            <img src="${track.cover}" alt="${track.title}">
                        </div>
                        <div class="playlist-item-info">
                            <div class="playlist-item-title">${track.title}</div>
                            <div class="playlist-item-artist">${track.artist}</div>
                        </div>
                        <div class="playlist-item-duration">${track.duration}</div>
                    `;

      item.addEventListener('click', () => {
        currentTrackIndex = index;
        loadTrack(currentTrackIndex);
        playAudio();
        if (window.innerWidth <= 900) {
          hideSidebar();
        }
      });

      playlistContainer.appendChild(item);
    });
  }

  // Handle keyboard shortcuts
  function handleKeyPress(e) {
    switch (e.code) {
      case 'Space':
        e.preventDefault();
        togglePlayPause();
        break;
      case 'ArrowRight':
        e.preventDefault();
        audio.currentTime = Math.min(audio.currentTime + 5, audio.duration);
        break;
      case 'ArrowLeft':
        e.preventDefault();
        audio.currentTime = Math.max(audio.currentTime - 5, 0);
        break;
      case 'ArrowUp':
        e.preventDefault();
        volume = Math.min(volume + 0.1, 1);
        volumeSlider.value = volume;
        updateVolume();
        break;
      case 'ArrowDown':
        e.preventDefault();
        volume = Math.max(volume - 0.1, 0);
        volumeSlider.value = volume;
        updateVolume();
        break;
      case 'KeyM':
        e.preventDefault();
        toggleMute();
        break;
      case 'KeyL':
        e.preventDefault();
        toggleLike();
        break;
    }
  }

  // Initialize the player
  initPlayer();
});