window.ARApp = {
  minScale: 0.0001,  // minimum zoom scale
  maxScale: 3000.0,  // maximum zoom scale
  scaleStep: 0.1, // how much to scale per zoom action
  gltfLoader: new THREE.GLTFLoader(),
  glbFilePaths: [
    "assets/miniProject/solar_system.glb",
    "assets/miniProject/andromeda.glb",
    "assets/miniProject/galaxy.glb",
    "assets/miniProject/various_planets.glb",
    "assets/miniProject/the_planetary_system_of__hd_3167.glb",
    "assets/miniProject/sun.glb",
    "assets/miniProject/moon.glb",
    "assets/miniProject/earth.glb",
    "assets/miniProject/jupiter.glb",
    "assets/miniProject/mercury.glb",
    "assets/miniProject/neptune.glb",
    "assets/miniProject/plenet_mars.glb",
    "assets/miniProject/planet_uranus.glb",
    "assets/miniProject/saturn_planet.glb",
    ],

  glbModelsScales: [
    0.9,
    0.001,
    0.1,
    0.095,
    0.3,
    0.01,
    1,
    0.9,
    0.1,
    0.15,
    2,
    0.005,
    0.5,
    0.08,
    0.005,
    0.25,
    0.2,
    0.5,
    0.15,
    1.5,
    0.25,
    0.00000025,
    0.00015,
    75,
    3.00,
    0.15
  ],
  models: new Array(26),
  mixers: new Array(26),
  currentlyShownModel: null,
  currentlyShownModelMixer: null,
  currentlyShownModelIndex: 0,
  reticle: null,
  rootScene: null,
  currentlyPlayingAudio: null,
  descriptions: [
    "Ant description...",
    "Bee description...",
    "Cockroach description...",
    "Dung Beetle description..."
  ],
  sounds: [
    "sounds/miniProject/Solar.m4a",
    "sounds/miniProject/Andromeda.m4a",
    "sounds/miniProject/Galaxy.m4a",
    "sounds/miniProject/Planet.m4a",
    "sounds/miniProject/Planetry_system.m4a",
    "sounds/miniProject/Sun.m4a",
    "sounds/miniProject/Moon.m4a",
    "sounds/miniProject/Earth.m4a",
    "sounds/miniProject/Jupiter.m4a",
    "sounds/miniProject/Mercury.m4a",
    "sounds/miniProject/Neptun.m4a",
    "sounds/miniProject/Mars.m4a",
    "sounds/miniProject/Urans.m4a",
    "sounds/miniProject/Saturn.m4a",
  ],
  loadingStates: [],
};

window.ARApp.init = function() {
  
  this.initTouchZoom();
  this.initUI();
};

window.ARApp.zoomModel = function(zoomIn) {
  if (!this.currentlyShownModel) return;
  
  const currentScale = this.currentlyShownModel.scale.x;
  let newScale;
  
  if (zoomIn) {
      newScale = Math.min(currentScale + this.scaleStep, this.maxScale);
  } else {
      newScale = Math.max(currentScale - this.scaleStep, this.minScale);
  }
  
  this.currentlyShownModel.scale.set(newScale, newScale, newScale);
};

window.ARApp.loadModel = function(ModelIndex) {
  return new Promise((resolve, reject) => {
    this.loadingStates[ModelIndex] = true;
    this.gltfLoader.load(this.glbFilePaths[ModelIndex], (gltf) => {
      let glbModel = gltf.scene;
      glbModel.scale.set(this.glbModelsScales[ModelIndex], this.glbModelsScales[ModelIndex], this.glbModelsScales[ModelIndex]);
      glbModel.animations = gltf.animations;
      this.models[ModelIndex] = glbModel;
      this.mixers[ModelIndex] = new THREE.AnimationMixer(glbModel);
      this.loadingStates[ModelIndex] = false;
      updateCarouselButtonState(ModelIndex, false);
      resolve();
    }, undefined, reject);
  });
};

window.ARApp.showModelFromMemory = function(index, position, scene) {
  const i = index < 0 ? this.models.length -1 : index >= this.models.length ? 0 : index;

  if(this.currentlyShownModel != null){
    scene.remove(this.currentlyShownModel);
    this.currentlyShownModelMixer.stopAllAction();
  }

  this.currentlyShownModel = this.models[i];
  this.currentlyShownModel.position.copy(position);
  this.currentlyShownModelIndex = i;
  this.currentlyShownModelMixer = this.mixers[i];
  const clip = this.currentlyShownModel.animations[0];
  const action = this.currentlyShownModelMixer.clipAction(clip);
  action.setDuration(clip.duration);
  action.play();
  scene.add(this.currentlyShownModel);
};
window.ARApp.playSoundForCurrentModel = function() {
  const soundSrc = this.sounds[this.currentlyShownModelIndex];
  const soundButtonImg = document.getElementById("soundIcon");
  this.toggleAudio(false);
  this.currentlyPlayingAudio = new Audio(soundSrc);
  this.currentlyPlayingAudio.playbackRate = 1;
  this.currentlyPlayingAudio.play();
  soundButtonImg.src = "icons/pause.png";
  this.currentlyPlayingAudio.onended = () => {
    soundButtonImg.src = "icons/play.png";
  };
};

window.ARApp.toggleAudio = function (shouldPlay) {
  const soundSrc = this.sounds[this.currentlyShownModelIndex];
  const soundButtonImg = document.getElementById("soundIcon");

  if(this.currentlyPlayingAudio!= null && !this.currentlyPlayingAudio.paused && !shouldPlay){
    this.currentlyPlayingAudio.pause();
    soundButtonImg.src = "icons/play.png";
  }else if(this.currentlyPlayingAudio!= null && this.currentlyPlayingAudio.paused && shouldPlay){
    this.currentlyPlayingAudio = new Audio(soundSrc);
    this.currentlyPlayingAudio.playbackRate = 1;
    this.currentlyPlayingAudio.play();
    soundButtonImg.src = "icons/pause.png";
    this.currentlyPlayingAudio.onended = () => {
      soundButtonImg.src = "icons/play.png";
    }
  }
}

window.ARApp.initTouchZoom = function() {
  let initialDistance = 0;
  let currentScale = 1;

  document.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2 && this.currentlyShownModel) {
      initialDistance = Math.hypot(
        e.touches[0].pageX - e.touches[1].pageX,
        e.touches[0].pageY - e.touches[1].pageY
      );

      currentScale = this.currentlyShownModel.scale.x;
    } else {
      initialDistance = 0;
    }
  });

  document.addEventListener('touchmove', (e) => {
    if (
      e.touches.length === 2 &&
      this.currentlyShownModel &&
      initialDistance > 0
    ) {
      const distance = Math.hypot(
        e.touches[0].pageX - e.touches[1].pageX,
        e.touches[0].pageY - e.touches[1].pageY
      );

      const scale = (distance / initialDistance) * currentScale;
      const clampedScale = Math.min(
        Math.max(scale, this.minScale),
        this.maxScale
      );

      this.currentlyShownModel.scale.set(
        clampedScale,
        clampedScale,
        clampedScale
      );
    }
  });

  document.addEventListener('touchend', () => {
    initialDistance = 0;
  });
};


window.ARApp.initUI = function() {

  const zoomInBtn = document.getElementById('zoomIn');
  const zoomOutBtn = document.getElementById('zoomOut');
  
  zoomInBtn.onclick = () => this.zoomModel(true);
  zoomOutBtn.onclick = () => this.zoomModel(false);

  const carousel = document.getElementById('modelCarousel');
  this.glbFilePaths.forEach((path, index) => {
    const buttonImageName = new String(path).replace("/assets/miniProject/","").replace(".glb","");
    const button = document.createElement('button');
    button.style.background = "transparent";
    button.style.margin = "5px";
    button.classList.add('round-button');
    button.innerHTML = `<img src="../thumbnails/${buttonImageName}.png" alt="Model ${index+1}"">`;
    // console.log(`Image path: ../thumbnails/${buttonImageName}.png`);
    button.onclick = () => {
      if(this.models[index] == undefined || this.models[index] == null) {
        this.loadModel(index).then(() => {
          this.showModelFromMemory(index,this.reticle.position,this.rootScene);
          this.playSoundForCurrentModel();
        });
      }else{
        this.showModelFromMemory(index,this.reticle.position,this.rootScene);
        this.playSoundForCurrentModel();
      }
    }; // Update to call with correct parameters
    // button.disabled = true; // Initially disabled
    carousel.appendChild(button);
  });
  
  const soundButton = document.getElementById('playSound');
  soundButton.className = 'round-button'
  soundButton.onclick = () => {
    this.toggleAudio(this.currentlyPlayingAudio.paused);
  };

  // Fill model descriptions dropdown
  const descriptionsDropdown = document.getElementById('modelDescriptions');
  this.descriptions.forEach((desc, index) => {
    let option = document.createElement('option');
    option.innerText = desc;
    descriptionsDropdown.appendChild(option);
  });
};

// Make this public to update button state when model loads
function updateCarouselButtonState(index, disabled) {
  const carousel = document.getElementById('modelCarousel');
  carousel.children[index].disabled = disabled;
}

class Reticle extends THREE.Object3D {
  constructor() {
    super();

    this.loader = new THREE.GLTFLoader();
    this.loader.load("assets/reticle.glb", (gltf) => {
      const glbreticle = gltf.scene;
      glbreticle.scale.set(1,1,1);
      gltf.scene.traverse(function(child){
        if(child.isMesh === true){
          child.material.transparent = true;
          child.material.opacity = 0.5;
        }
      })
      //set the scene transparent
      this.add(glbreticle);
    })

    this.visible = false;
  }
}

window.DemoUtils = {
  createLitScene() {
    const scene = new THREE.Scene();
    const light = new THREE.AmbientLight(0xffffff, 1);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 15, 10);
    directionalLight.castShadow = true;

    const planeGeometry = new THREE.PlaneGeometry(2000, 2000);
    planeGeometry.rotateX(-Math.PI / 2);

    const shadowMesh = new THREE.Mesh(planeGeometry, new THREE.ShadowMaterial({
      color: 0x111111,
      opacity: 0.2,
    }));

    shadowMesh.name = "shadowMesh";
    shadowMesh.receiveShadow = true;
    shadowMesh.position.y = 10000;

    scene.add(shadowMesh);
    scene.add(light);
    scene.add(directionalLight);

    return scene;
  }
};

function onNoXRDevice() {
  document.body.classList.add("unsupported");
}
