// -- main.js
// 새롭게 만든 벡터 필드 템플릿 코드를 사용하도록 수정
// 벡터 필드 템플릿 코드 가져오기       
// import { TEMPLATE_1, TEMPLATE_2 } from './vectorFieldTemplates.js';

(function() {
    "use strict";

    var windowSize = new THREE.Vector2(window.innerWidth, window.innerHeight);

    var renderer = new THREE.WebGLRenderer();
    renderer.autoClear = false;
    renderer.sortObjects = false;
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(windowSize.x, windowSize.y);
    renderer.setClearColor(0x00ff00);
    document.body.appendChild(renderer.domElement);

    var stats = new Stats();
    stats.setMode(0);
    stats.domElement.style.position = "absolute";
    stats.domElement.style.left = "0px";
    stats.domElement.style.top = "0px";
    document.body.appendChild(stats.domElement);

    var grid = {
        // size: new THREE.Vector2(512, 256),
        size: new THREE.Vector2(256, 128),
        scale: 1,
        applyBoundaries: false,
    };
    var time = {
        step: 1,
    };
    var displayScalar, displayVector;
    var displaySettings = {
        slab: "density"
    };
    var solver, gui;
    var mouse = new F2D.Mouse(grid);

    // 템플릿 확인 코드
    let vectorTemplates = [];
    fetch('/fluids-2d/js/f2d/vector_templates.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('네트워크 응답이 올바르지 않습니다.');
            }
            return response.json();
        })
        .then(data => {
            vectorTemplates = data;
            console.log('벡터 템플릿 로딩 성공!', vectorTemplates.length, '개');
            // init(shaders);
        })
        .catch(error => {
            console.error('벡터 템플릿 로딩 실패!', error);
        });

    function init(shaders) {
        solver = F2D.Solver.make(grid, time, windowSize, shaders);

        displayScalar = new F2D.Display(shaders.basic, shaders.displayscalar);
        displayVector = new F2D.Display(shaders.basic, shaders.displayvector);

        gui = new dat.GUI();
        gui.add(displaySettings, "slab", [
            "density",
            "velocity",
            "divergence",
            "pressure"
        ]);
        gui.add(time, "step").min(0).step(0.01);

        var advectFolder = gui.addFolder("Advect");
        advectFolder.add(solver.advect, "dissipation", {
            "none": 1,
            "slow": 0.998,
            "fast": 0.992,
            "very fast": 0.9
        });

        var viscosityFolder = gui.addFolder("Viscosity");
        viscosityFolder.add(solver, "applyViscosity");
        viscosityFolder.add(solver, "viscosity").min(0).step(0.01);

        var vorticityFolder = gui.addFolder("Vorticity");
        vorticityFolder.add(solver, "applyVorticity");
        vorticityFolder.add(solver.vorticityConfinement, "curl").min(0).step(0.01);

        var poissonPressureEqFolder = gui.addFolder("Poisson Pressure Equation");
        poissonPressureEqFolder.add(solver.poissonPressureEq, "iterations", 0, 500, 1);

        // we need a splat color "adapter" since we want values between 0 and
        // 1 but also since dat.GUI requires a JavaScript array over a Three.js
        // vector
        var splatSettings = {
            color: [
                solver.ink.x * 255,
                solver.ink.y * 255,
                solver.ink.z * 255
            ]
        };
        var splatFolder = gui.addFolder("Splat");
        splatFolder.add(solver.splat, "radius").min(0);
        splatFolder.addColor(splatSettings, "color").onChange(function(value) {
            solver.ink.set(value[0] / 255, value[1] / 255, value[2] / 255);
        });

        var gridFolder = gui.addFolder("Grid");
        gridFolder.add(grid, "applyBoundaries");
        gridFolder.add(grid, "scale");

        requestAnimationFrame(update);
    }

    // 테스트용 키보드 이벤트 추가
    let currentTemplate = null;
    // ==================================================
    window.addEventListener('keydown', (event) => {
        // 키보드에서 누른 키를 숫자로 변환
        const key = parseInt(event.key);
        
        // 1~5번 키를 눌렀고, vectorTemplates가 그만큼의 데이터를 가지고 있다면
        if (key >= 1 && key <= vectorTemplates.length) {
            console.log(`JSON 템플릿 ${key}번 활성화!`);
            // 키보드 숫자 '1'을 배열 인덱스 '0'에 매핑
            currentTemplate = vectorTemplates[key - 1]; 
        } else if (event.key === '0') {
            // 0번 키를 누르면 힘을 비활성화
            console.log("외력 없음");
            currentTemplate = null;
        }
    });

    // window.addEventListener("keydown", function(event) {
    //     switch (event.key) {
    //         case "1":
    //         currentTemplate = TEMPLATE_1;
    //         break;
    //     case "2":
    //         currentTemplate = TEMPLATE_2;
    //         break;
    //     case "0":
    //         currentTemplate = null;
    //         break;
    //     }
    // });

    // 키에서 손을 떼면 템플릿을 비움!
    window.addEventListener('keyup', (event) => {
        // 1번이나 2번 키에서 손을 뗐을 때만 null로 바꿈
        if (event.key === '1' || event.key === '2') {
            currentTemplate = null;
        }
    });

    function update() {
        stats.begin();

        solver.step(renderer, mouse);

        // applyForceField 함수를 통해 벡터 템플릿 적용
        solver.applyForceField(renderer, currentTemplate);

        render();

        stats.end();
        requestAnimationFrame(update);
    }

    function render() {
        var display, read;
        switch (displaySettings.slab) {
        case "velocity":
            display = displayVector;
            display.scaleNegative();
            read = solver.velocity.read;
            break;
        case "density":
            display = displayScalar;
            display.scale.copy(solver.ink);
            display.bias.set(0, 0, 0);
            read = solver.density.read;
            break;
        case "divergence":
            display = displayScalar;
            display.scaleNegative();
            read = solver.velocityDivergence.read;
            break;
        case "pressure":
            display = displayScalar;
            display.scaleNegative();
            read = solver.pressure.read;
            break;
        }
        display.render(renderer, read);
    }

    function resize() {
        windowSize.set(window.innerWidth, window.innerHeight);
        renderer.setSize(windowSize.x, windowSize.y);
    }
    window.onresize = resize;

    var loader = new F2D.FileLoader("shaders", [
        "advect.fs",
        "basic.vs",
        "gradient.fs",
        "jacobiscalar.fs",
        "jacobivector.fs",
        "displayscalar.fs",
        "displayvector.fs",
        "divergence.fs",
        "splat.fs",
        "vorticity.fs",
        "vorticityforce.fs",
        "boundary.fs"
    ]);
    loader.run(function(files) {
        // remove file extension before passing shaders to init
        var shaders = {};
        for (var name in files) {
            shaders[name.split(".")[0]] = files[name];
        }
        init(shaders);
    });
}());
