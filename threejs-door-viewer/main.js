import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

class DoorViewer {
    constructor() {
        this.scene = null
        this.camera = null
        this.renderer = null
        this.controls = null
        this.loader = null
        this.loadedModel = null
        this.autoRotateSpeed = 0.5
        this.isAutoRotating = true
        
        this.init()
    }

    init() {
        this.setupScene()
        this.setupCamera()
        this.setupRenderer()
        this.setupControls()
        this.setupLights()
        this.setupLoader()
        this.setupEventListeners()
        this.loadGLTF()
        this.animate()
    }

    setupScene() {
        this.scene = new THREE.Scene()
        this.scene.background = new THREE.Color(0x2a2a2a)
        this.scene.fog = new THREE.Fog(0x2a2a2a, 10, 50)
    }

    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        )
        this.camera.position.set(0, 0, 5)
    }

    setupRenderer() {
        const canvas = document.getElementById('canvas')
        this.renderer = new THREE.WebGLRenderer({ 
            canvas,
            antialias: true,
            alpha: true
        })
        this.renderer.setSize(window.innerWidth, window.innerHeight)
        this.renderer.setPixelRatio(window.devicePixelRatio)
        this.renderer.shadowMap.enabled = true
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
        this.renderer.outputEncoding = THREE.sRGBEncoding
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping
        this.renderer.toneMappingExposure = 1
    }

    setupControls() {
        this.controls = new OrbitControls(this.camera, this.renderer.domElement)
        this.controls.enableDamping = true
        this.controls.dampingFactor = 0.05
        this.controls.enableZoom = true
        this.controls.enablePan = true
        this.controls.maxDistance = 20
        this.controls.minDistance = 1
    }

    setupLights() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6)
        this.scene.add(ambientLight)

        // Main directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
        directionalLight.position.set(5, 10, 5)
        directionalLight.castShadow = true
        directionalLight.shadow.mapSize.width = 2048
        directionalLight.shadow.mapSize.height = 2048
        directionalLight.shadow.camera.near = 0.5
        directionalLight.shadow.camera.far = 50
        directionalLight.shadow.camera.left = -10
        directionalLight.shadow.camera.right = 10
        directionalLight.shadow.camera.top = 10
        directionalLight.shadow.camera.bottom = -10
        this.scene.add(directionalLight)

        // Fill light
        const fillLight = new THREE.DirectionalLight(0xffffff, 0.3)
        fillLight.position.set(-5, 0, -5)
        this.scene.add(fillLight)
    }

    setupLoader() {
        this.loader = new GLTFLoader()
    }

    loadGLTF() {
        const loadingElement = document.getElementById('loading')
        
        this.loader.load(
            './scene.gltf',
            (gltf) => {
                console.log('GLTF loaded successfully:', gltf)
                
                this.loadedModel = gltf.scene
                
                // Configure shadows and materials
                this.loadedModel.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true
                        child.receiveShadow = true
                        
                        // Ensure materials are properly configured
                        if (child.material) {
                            child.material.needsUpdate = true
                        }
                    }
                })
                
                // Center the model
                const box = new THREE.Box3().setFromObject(this.loadedModel)
                const center = box.getCenter(new THREE.Vector3())
                this.loadedModel.position.x = -center.x
                this.loadedModel.position.y = -center.y
                this.loadedModel.position.z = -center.z
                
                // Adjust camera position
                const size = box.getSize(new THREE.Vector3())
                const maxDim = Math.max(size.x, size.y, size.z)
                this.camera.position.z = maxDim * 2
                this.controls.target.set(0, 0, 0)
                this.controls.update()
                
                this.scene.add(this.loadedModel)
                loadingElement.style.display = 'none'
            },
            (progress) => {
                const percentage = (progress.loaded / progress.total * 100)
                console.log('Loading progress: ' + percentage + '%')
                loadingElement.textContent = `Loading... ${Math.round(percentage)}%`
            },
            (error) => {
                console.error('Error loading GLTF:', error)
                loadingElement.textContent = 'Error loading model'
                loadingElement.style.color = '#ff6b6b'
            }
        )
    }

    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight
            this.camera.updateProjectionMatrix()
            this.renderer.setSize(window.innerWidth, window.innerHeight)
        })

        // Controls
        document.getElementById('resetCamera').addEventListener('click', () => {
            this.camera.position.set(0, 0, 5)
            this.controls.target.set(0, 0, 0)
            this.controls.update()
        })

        document.getElementById('autoRotate').addEventListener('change', (e) => {
            this.isAutoRotating = e.target.checked
        })

        document.getElementById('speed').addEventListener('input', (e) => {
            this.autoRotateSpeed = parseFloat(e.target.value)
        })
    }

    animate() {
        requestAnimationFrame(() => this.animate())
        
        // Auto rotate
        if (this.isAutoRotating && this.loadedModel) {
            this.loadedModel.rotation.y += this.autoRotateSpeed * 0.01
        }
        
        this.controls.update()
        this.renderer.render(this.scene, this.camera)
    }
}

// Initialize the app
new DoorViewer()