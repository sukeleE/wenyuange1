// 全局变量
let scene, camera, renderer, controls, model, raycaster, mouse;
let isAnimating = false;
let isProcessingClick = false;
let currentPopup = null;
let cameraAnimation = null;
let cameraConfig = {
    default: { position: new THREE.Vector3(0, 10, 30), target: new THREE.Vector3(0, 5, 0) },
    drumTower: { position: new THREE.Vector3(5, 5, 15), target: new THREE.Vector3(0, 3, 0) },
    pavilion: { position: new THREE.Vector3(-5, 5, 15), target: new THREE.Vector3(0, 3, 0) },
    bulletinBoard: { position: new THREE.Vector3(0, 5, 15), target: new THREE.Vector3(0, 3, 0) }
};

// 桃花粒子系统
let peachBlossomParticles = [];
let peachBlossomGeometry, peachBlossomMaterial;

// 文章数据库
const articlesDatabase = {
    'deng-que-lou': {
        title: '登鹳雀楼',
        author: '唐 · 王之涣',
        text: [
            '白日依山尽，黄河入海流。',
            '欲穷千里目，更上一层楼。'
        ],
        analysis: [
            '这首诗描绘了诗人登上鹳雀楼所见的壮丽景色，表达了积极向上的进取精神。',
            '前两句写景，后两句抒情，意境开阔，气势磅礴，是唐代五言绝句的代表作之一。',
            '诗中"欲穷千里目，更上一层楼"两句，不仅是对自然景色的描绘，更是富含哲理的人生感悟，激励人们不断追求更高的目标。'
        ],
        notes: [
            '① 鹳雀楼：旧址在山西永济县，楼高三层，前对中条山，下临黄河。传说常有鹳雀在此停留，故有此名。',
            '② 白日：太阳。',
            '③ 依：依傍。',
            '④ 尽：消失。',
            '⑤ 穷：尽，使达到极点。',
            '⑥ 千里目：眼界宽阔。'
        ],
        translation: '太阳依傍着西山慢慢地沉没，滔滔黄河朝着东海汹涌奔流。若想把千里的风光景物看够，那就要登上更高的一层城楼。'
    },
    '静夜思': {
        title: '静夜思',
        author: '唐 · 李白',
        text: [
            '床前明月光，疑是地上霜。',
            '举头望明月，低头思故乡。'
        ],
        analysis: [
            '这首诗描写了诗人在寂静的夜晚，看到明月映照在床前，误以为是地上的霜，从而引发了对故乡的思念之情。',
            '诗的语言简洁明快，意境深远，通过对自然景物的描写，表达了诗人对故乡的深切思念。',
            '此诗语言朴素自然，情感真挚，是李白的代表作之一，也是中国古代诗歌中的经典之作。'
        ],
        notes: [
            '① 静夜思：静静的夜里，产生的思绪。',
            '② 床：此诗中的"床"指的是古代的坐具，不是现代的睡床。',
            '③ 举头：抬起头。'
        ],
        translation: '明亮的月光洒在床前的地面上，好像地上泛起了一层霜。我禁不住抬起头来，看那天窗外空中的一轮明月，不由得低头沉思，想起远方的家乡。'
    },
    '望庐山瀑布': {
        title: '望庐山瀑布',
        author: '唐 · 李白',
        text: [
            '日照香炉生紫烟，遥看瀑布挂前川。',
            '飞流直下三千尺，疑是银河落九天。'
        ],
        analysis: [
            '这首诗描绘了庐山瀑布的壮丽景象，表现了诗人对大自然的热爱和赞美之情。',
            '前两句写香炉峰在阳光的照射下，产生紫色的云烟，远远望去，瀑布像一条白练挂在山前。后两句用夸张的手法，描写瀑布从高处飞泻而下的壮观景象。',
            '诗中"飞流直下三千尺，疑是银河落九天"两句，想象奇特，气势磅礴，成为千古名句。'
        ],
        notes: [
            '① 庐山：在江西省九江市南，是我国著名的风景区。',
            '② 香炉：指香炉峰，在庐山西北，因形似香炉且山上经常笼罩着云烟而得名。',
            '③ 紫烟：指云雾呈紫色。',
            '④ 前川：山前的溪水。',
            '⑤ 银河：天上的星河。'
        ],
        translation: '阳光照射在香炉峰上，生出一片紫色的云烟，远远望去，瀑布像一条白练挂在山前的溪流上。瀑布从高处飞流直下，仿佛有三千尺长，让人怀疑是银河从天上泻落到人间。'
    },
    '春望': {
        title: '春望',
        author: '唐 · 杜甫',
        text: [
            '国破山河在，城春草木深。',
            '感时花溅泪，恨别鸟惊心。',
            '烽火连三月，家书抵万金。',
            '白头搔更短，浑欲不胜簪。'
        ],
        analysis: [
            '这首诗写于安史之乱时期，诗人通过描写春日长安的破败景象，表达了对国家命运的忧虑和对亲人的思念之情。',
            '诗的前四句写春日长安的景象，国家虽然破碎，但山河依旧存在，春天的长安城草木丛生，一片荒凉。诗人见花落泪，闻鸟惊心，表现了他对时局的感伤。',
            '后四句写战乱中的感受，战火持续了三个月，家书的珍贵比得上万两黄金。诗人因忧愁而白发稀疏，几乎插不住簪子。'
        ],
        notes: [
            '① 国破：指唐朝都城长安被安史叛军攻破。',
            '② 感时：感伤时局。',
            '③ 烽火：古代边防报警的烟火，这里指战争。',
            '④ 家书：家信。',
            '⑤ 搔：用手指轻轻地抓。',
            '⑥ 簪：古代用来固定头发的一种首饰。'
        ],
        translation: '国家虽然破碎了，但山河依旧存在；春天来了，长安城里草木丛生，一片荒凉。感伤时局，看到花开反而落泪；怅恨离别，听到鸟鸣反而惊心。战火持续了三个月，一封家信比万两黄金还珍贵。愁绪缠绕，白发越搔越稀疏，简直要插不住簪子了。'
    },
    '陋室铭': {
        title: '陋室铭',
        author: '唐 · 刘禹锡',
        text: [
            '山不在高，有仙则名。水不在深，有龙则灵。',
            '斯是陋室，惟吾德馨。苔痕上阶绿，草色入帘青。',
            '谈笑有鸿儒，往来无白丁。',
            '可以调素琴，阅金经。无丝竹之乱耳，无案牍之劳形。',
            '南阳诸葛庐，西蜀子云亭。孔子云：何陋之有？'
        ],
        analysis: [
            '这是一篇铭文，通过对陋室的描写，表达了作者高洁傲岸的节操和安贫乐道的情趣。',
            '文章开头以山水起兴，说明事物的价值不在于外表，而在于内在的品质。接着描写陋室的环境和主人的交往，表现了主人的高雅情趣。',
            '最后以古代贤人的居所作比，说明陋室不陋，关键在于居住者的品德。全文语言简洁，寓意深刻。'
        ],
        notes: [
            '① 铭：古代刻在器物上用来警戒自己或称述功德的文字，后来成为一种文体。',
            '② 馨：香气，这里指品德高尚。',
            '③ 鸿儒：博学的人。',
            '④ 白丁：平民，这里指没有学问的人。',
            '⑤ 素琴：不加装饰的琴。',
            '⑥ 金经：指佛经。',
            '⑦ 丝竹：指音乐。',
            '⑧ 案牍：指官府的公文。'
        ],
        translation: '山不在于高，有了神仙就会有名气；水不在于深，有了龙就会有灵气。这是一间简陋的屋子，只是我品德高尚就不觉得简陋了。苔痕碧绿，长上了台阶；草色青葱，映入了帘子。在这里谈笑的都是博学的人，来往的没有无学问的人。可以弹奏不加装饰的琴，阅读佛经。没有嘈杂的音乐扰乱耳朵，没有官府的公文使身体劳累。南阳有诸葛亮的草庐，西蜀有扬子云的亭子。孔子说：有什么简陋的呢？'
    },
    '爱莲说': {
        title: '爱莲说',
        author: '宋 · 周敦颐',
        text: [
            '水陆草木之花，可爱者甚蕃。',
            '晋陶渊明独爱菊。自李唐来，世人甚爱牡丹。',
            '予独爱莲之出淤泥而不染，濯清涟而不妖，',
            '中通外直，不蔓不枝，香远益清，亭亭净植，可远观而不可亵玩焉。',
            '予谓菊，花之隐逸者也；牡丹，花之富贵者也；莲，花之君子者也。',
            '噫！菊之爱，陶后鲜有闻。莲之爱，同予者何人？牡丹之爱，宜乎众矣！'
        ],
        analysis: [
            '这是一篇散文，通过对莲花的描写，表达了作者洁身自好、不与世俗同流合污的高尚情操。',
            '文章以菊花、牡丹、莲花三种花作对比，菊花象征隐士，牡丹象征富贵，莲花象征君子。作者独爱莲花，表现了他对君子品格的追求。',
            '文中"出淤泥而不染，濯清涟而不妖"两句，成为描写君子品格的千古名句。'
        ],
        notes: [
            '① 蕃：多。',
            '② 淤泥：河沟或池塘里积存的污泥。',
            '③ 濯：洗涤。',
            '④ 清涟：水清而有微波，这里指清水。',
            '⑤ 妖：美丽而不端庄。',
            '⑥ 蔓：生藤蔓。',
            '⑦ 枝：长枝节。',
            '⑧ 亭亭：耸立的样子。',
            '⑨ 植：树立。',
            '⑩ 亵玩：玩弄。'
        ],
        translation: '水上、陆地上各种草本木本的花，值得喜爱的非常多。晋代的陶渊明唯独喜爱菊花。从李氏唐朝以来，世人大多喜爱牡丹。我唯独喜爱莲花从积存的淤泥中长出却不被污染，经过清水的洗涤却不显得妖艳。（它的茎）中间贯通外形挺直，不生蔓，也不长枝。香气传播更加清香，笔直洁净地竖立在水中。（人们）可以远远地观赏（莲），而不可轻易地玩弄它啊。我认为菊花，是花中的隐士；牡丹，是花中的富贵者；莲花，是花中的君子。唉！对于菊花的喜爱，在陶渊明以后很少听到了。对于莲花的喜爱，和我一样的还有谁？（对于）牡丹的喜爱，人数当然就很多了!'
    }
};

// 初始化函数
function init() {
    // 创建场景
    scene = new THREE.Scene();
    // 不设置场景背景，使用body的背景图片
    scene.background = null;
    
    // 创建相机
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(2, 11, 25);
    camera.rotation.x = -0.1;
    camera.rotation.y = 0.1;
    
    // 创建渲染器，开启alpha通道支持透明背景
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // 添加到DOM
    document.getElementById('canvas-container').appendChild(renderer.domElement);
    
    // 添加环境光
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    // 添加定向光
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    scene.add(directionalLight);
    
    // 添加点光源（用于高光效果）
    const pointLight = new THREE.PointLight(0xffffff, 0.5);
    pointLight.position.set(0, 10, 0);
    scene.add(pointLight);
    
    // 鼠标和射线检测
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    
    // 初始化桃花粒子系统
    initPeachBlossomParticles();
    
    // 加载模型
    loadModel();
    
    // 添加鼠标移动事件
    window.addEventListener('mousemove', onMouseMove, false);
    
    // 添加鼠标点击事件
    window.addEventListener('click', onMouseClick, false);
    
    // 窗口大小调整
    window.addEventListener('resize', onWindowResize, false);
    
    // 初始化登录系统
    initAuthSystem();
    
    // 隐藏加载动画
    setTimeout(() => {
        document.getElementById('loading').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('loading').style.display = 'none';
        }, 500);
    }, 1000);
}

// 加载模型
function loadModel() {
    const loader = new THREE.GLTFLoader();
    
    // 添加DRACO加载器支持
    const dracoLoader = new THREE.DRACOLoader();
    dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/draco/');
    loader.setDRACOLoader(dracoLoader);
    
    // 加载模型
    loader.load('models/浮岛301.glb', (gltf) => {
        model = gltf.scene;
        scene.add(model);
        
        // 调整模型位置和缩放
        model.position.set(0, -5, 0);
        model.scale.set(1, 1, 1);
        
        console.log('模型加载完成');
    }, (xhr) => {
        console.log((xhr.loaded / xhr.total * 100) + '% 已加载');
    }, (error) => {
        console.error('模型加载错误:', error);
    });
}

// 鼠标移动事件
function onMouseMove(event) {
    // 检查登录状态
    if (window.sceneLocked || (window.AuthSystem && !window.AuthSystem.isLoggedIn())) {
        return;
    }
    
    if (isAnimating) return;
    
    // 计算鼠标位置
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    // 更新射线
    raycaster.setFromCamera(mouse, camera);
    
    // 检测物体
    const intersects = raycaster.intersectObjects(model.children, true);
    
    // 处理悬停效果
    if (intersects.length > 0) {
        const object = intersects[0].object;
        const objectName = object.name || object.parent.name;
        
        // 高亮效果
        object.material = object.material || object.parent.material;
        if (object.material) {
            object.material.emissive.set(0xffff00);
            object.material.emissiveIntensity = 0.3;
        }
        
        // 显示提示
        document.body.style.cursor = 'pointer';
    } else {
        // 恢复材质
        if (model) {
            model.traverse((child) => {
                if (child.material) {
                    child.material.emissive.set(0x000000);
                    child.material.emissiveIntensity = 0;
                }
            });
        }
        document.body.style.cursor = 'default';
    }
}

// 鼠标点击事件
function onMouseClick(event) {
    // 检查登录状态
    if (window.sceneLocked || (window.AuthSystem && !window.AuthSystem.isLoggedIn())) {
        return;
    }
    
    if (isAnimating || isProcessingClick) return;
    
    // 计算鼠标位置
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    // 更新射线
    raycaster.setFromCamera(mouse, camera);
    
    // 检测物体
    const intersects = raycaster.intersectObjects(model.children, true);
    
    if (intersects.length > 0) {
        const object = intersects[0].object;
        let objectName = object.name || object.parent.name;
        
        console.log('点击了:', objectName);
        
        // 处理点击事件
        handleObjectClick(objectName);
    }
}

// 处理物体点击
function handleObjectClick(objectName) {
    console.log('handleObjectClick 函数被调用:', objectName);
    
    // 检查登录状态
    if (window.sceneLocked || (window.AuthSystem && !window.AuthSystem.isLoggedIn())) {
        console.log('未登录或场景已锁定，禁止交互');
        return;
    }
    
    // 防止重复点击
    if (isAnimating || isProcessingClick) {
        console.log('正在动画或处理中，跳过点击处理');
        return;
    }
    
    isProcessingClick = true;
    
    // 根据物体名称处理不同的逻辑
    switch (objectName) {
        case '鼓楼':
            console.log('点击了鼓楼');
            showPopup('drum-tower-popup');
            break;
        case '古亭':
            console.log('点击了古亭');
            showPopup('pavilion-popup');
            break;
        case '布告板':
            console.log('点击了布告板');
            showPopup('bulletin-board-popup');
            updateBulletinBoard();
            break;
        default:
            console.log('未识别的物体:', objectName);
    }
    
    setTimeout(() => {
        isProcessingClick = false;
    }, 1000);
}

// 窗口大小调整
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// 初始化桃花粒子系统
function initPeachBlossomParticles() {
    console.log('初始化桃花粒子系统');
    
    // 创建粒子几何
    peachBlossomGeometry = new THREE.PlaneGeometry(1, 1); // 增加粒子大小
    
    // 创建粒子材质
    const textureLoader = new THREE.TextureLoader();
    const peachBlossomTexture = textureLoader.load('images/花瓣透明通道_爱给网_aigei_com.png', () => {
        console.log('桃花花瓣纹理加载成功');
    }, undefined, (error) => {
        console.error('桃花花瓣纹理加载失败:', error);
    });
    
    peachBlossomMaterial = new THREE.MeshBasicMaterial({
        map: peachBlossomTexture,
        transparent: true,
        alphaTest: 0.5,
        side: THREE.DoubleSide
    });
    
    // 创建粒子
    for (let i = 0; i < 100; i++) { // 调整粒子数量
        const particle = new THREE.Mesh(peachBlossomGeometry, peachBlossomMaterial);
        
        // 初始位置在摄像机前方
        const distance = 5; // 增加距离，使粒子更可见
        
        // 随机位置在摄像机前方的平面上
        const x = (Math.random() - 0.5) * 20; // 增加水平范围
        const y = Math.random() * 15 - 5; // 增加垂直范围
        const z = distance;
        
        // 存储粒子的本地坐标
        const localPosition = new THREE.Vector3(x, y, z);
        
        // 随机旋转
        particle.rotation.x = Math.random() * Math.PI * 2;
        particle.rotation.y = Math.random() * Math.PI * 2;
        particle.rotation.z = Math.random() * Math.PI * 2;
        
        // 随机缩放
        const scale = Math.random() * 1 + 0.5; // 增加粒子大小
        particle.scale.set(scale, scale, scale);
        
        // 添加到场景
        scene.add(particle);
        
        // 存储粒子信息
        peachBlossomParticles.push({
            mesh: particle,
            localPosition: localPosition,
            speed: Math.random() * 0.08 + 0.03, // 增加下落速度
            rotationSpeed: Math.random() * 0.05 + 0.02, // 增加旋转速度
            driftX: (Math.random() - 0.5) * 0.05, // 增加漂移速度
            distance: distance
        });
    }
    
    console.log('桃花粒子系统初始化完成，创建了', peachBlossomParticles.length, '个粒子');
}

// 更新桃花粒子
function updatePeachBlossomParticles() {
    // 获取摄像机位置和方向
    const cameraPosition = camera.position;
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    
    peachBlossomParticles.forEach(particle => {
        // 更新本地坐标
        particle.localPosition.y -= particle.speed;
        particle.localPosition.x += particle.driftX;
        
        // 旋转
        particle.mesh.rotation.x += particle.rotationSpeed;
        particle.mesh.rotation.y += particle.rotationSpeed * 0.5;
        
        // 重置位置
        if (particle.localPosition.y < -10) {
            particle.localPosition.x = (Math.random() - 0.5) * 20;
            particle.localPosition.y = Math.random() * 15 + 10;
        }
        
        // 计算粒子在世界空间中的位置
        const forward = new THREE.Vector3();
        camera.getWorldDirection(forward);
        forward.multiplyScalar(particle.distance);
        
        const right = new THREE.Vector3();
        right.crossVectors(camera.up, forward).normalize();
        right.multiplyScalar(particle.localPosition.x);
        
        const up = new THREE.Vector3();
        up.copy(camera.up).multiplyScalar(particle.localPosition.y);
        
        particle.mesh.position.copy(cameraPosition)
            .add(forward)
            .add(right)
            .add(up);
        
        // 始终面向摄像机
        particle.mesh.lookAt(cameraPosition);
    });
}

// 动画循环
function animate() {
    requestAnimationFrame(animate);
    
    // 更新控制器
    if (controls) {
        controls.update();
    }
    
    // 更新桃花粒子
    updatePeachBlossomParticles();
    
    // 渲染场景
    renderer.render(scene, camera);
}

// 显示弹窗
function showPopup(popupId) {
    // 关闭当前弹窗
    if (currentPopup) {
        closePopup(currentPopup);
    }
    
    // 显示新弹窗
    const popup = document.getElementById(popupId);
    if (popup) {
        popup.classList.add('show');
        currentPopup = popupId;
        
        // 如果是我的文章页面，加载文章列表
        if (popupId === 'drum-tower-popup') {
            setTimeout(() => {
                loadMyArticles();
            }, 100);
        }
    }
}

// 关闭弹窗
function closePopup(popupId) {
    const popup = document.getElementById(popupId);
    if (popup) {
        popup.classList.remove('show');
        if (currentPopup === popupId) {
            currentPopup = null;
        }
    }
}

// 切换标签页
function switchTab(tabName) {
    // 隐藏所有页面
    document.querySelectorAll('.tab-page').forEach(page => {
        page.classList.remove('active');
    });
    
    // 移除所有标签的激活状态
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // 显示选中的页面
    document.getElementById('page-' + tabName).classList.add('active');
    
    // 激活选中的标签
    document.getElementById('tab-' + tabName).classList.add('active');
    
    // 如果切换到我的文章页面，加载文章列表
    if (tabName === 'myarticles') {
        loadMyArticles();
    }
}

// 插入符号
function insertSymbol(symbol) {
    const content = document.getElementById('article-content');
    if (content) {
        const start = content.selectionStart;
        const end = content.selectionEnd;
        const text = content.value;
        content.value = text.substring(0, start) + symbol + text.substring(end);
        content.focus();
        content.setSelectionRange(start + 1, start + 1);
    }
}

// 保存文章
function saveArticle() {
    const title = document.getElementById('article-title').value;
    const author = document.getElementById('article-author').value;
    const content = document.getElementById('article-content').value;
    
    if (!title || !content) {
        alert('请填写标题和内容');
        return;
    }
    
    // 获取当前用户
    const currentUser = window.AuthSystem ? window.AuthSystem.getCurrentUser() : null;
    if (!currentUser) {
        alert('请先登录');
        return;
    }
    
    // 生成文章ID
    const articleId = Date.now().toString();
    
    // 创建文章对象
    const article = {
        id: articleId,
        title: title,
        author: author,
        content: content,
        userId: currentUser.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        published: false,
        likes: 0,
        comments: [],
        favoritedBy: []
    };
    
    // 保存到localStorage
    let articles = JSON.parse(localStorage.getItem('articles') || '[]');
    articles.push(article);
    localStorage.setItem('articles', JSON.stringify(articles));
    
    alert('文章保存成功！');
    
    // 清空表单
    document.getElementById('article-title').value = '';
    document.getElementById('article-author').value = '';
    document.getElementById('article-content').value = '';
}

// 发布文章
function publishArticle() {
    const title = document.getElementById('article-title').value;
    const author = document.getElementById('article-author').value;
    const content = document.getElementById('article-content').value;
    
    if (!title || !content) {
        alert('请填写标题和内容');
        return;
    }
    
    // 获取当前用户
    const currentUser = window.AuthSystem ? window.AuthSystem.getCurrentUser() : null;
    if (!currentUser) {
        alert('请先登录');
        return;
    }
    
    // 生成文章ID
    const articleId = Date.now().toString();
    
    // 创建文章对象
    const article = {
        id: articleId,
        title: title,
        author: author,
        content: content,
        userId: currentUser.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        published: true,
        likes: 0,
        comments: [],
        favoritedBy: []
    };
    
    // 保存到localStorage
    let articles = JSON.parse(localStorage.getItem('articles') || '[]');
    articles.push(article);
    localStorage.setItem('articles', JSON.stringify(articles));
    
    alert('文章发布成功！');
    
    // 清空表单
    document.getElementById('article-title').value = '';
    document.getElementById('article-author').value = '';
    document.getElementById('article-content').value = '';
}

// 预览文章
function previewArticle() {
    const title = document.getElementById('article-title').value;
    const author = document.getElementById('article-author').value;
    const content = document.getElementById('article-content').value;
    
    if (!title || !content) {
        alert('请填写标题和内容');
        return;
    }
    
    let preview = `标题: ${title}\n`;
    if (author) {
        preview += `作者: ${author}\n`;
    }
    preview += `\n${content}`;
    
    alert(preview);
}

// 加载我的文章
function loadMyArticles() {
    const container = document.getElementById('myarticles-list-container');
    if (!container) return;
    
    // 获取当前用户
    const currentUser = window.AuthSystem ? window.AuthSystem.getCurrentUser() : null;
    if (!currentUser) {
        container.innerHTML = '<div class="no-articles">请先登录</div>';
        return;
    }
    
    // 获取文章列表
    const articles = getArticles();
    
    if (articles.length === 0) {
        container.innerHTML = '<div class="no-articles">暂无文章，开始撰写您的第一篇吧~</div>';
        return;
    }
    
    // 生成文章列表
    container.innerHTML = '';
    articles.forEach(article => {
        const articleCard = document.createElement('div');
        articleCard.className = 'article-card';
        articleCard.innerHTML = `
            <h3>${article.title}</h3>
            <div class="article-info">
                <span>作者: ${article.author}</span> | 
                <span>创建时间: ${new Date(article.createdAt).toLocaleString()}</span>
            </div>
            <div class="article-actions">
                <button class="btn" onclick="previewArticleById('${article.id}')">预览</button>
                <button class="btn" onclick="editArticle('${article.id}')">编辑</button>
                <button class="btn btn-secondary" onclick="deleteArticle('${article.id}')">删除</button>
            </div>
        `;
        container.appendChild(articleCard);
    });
}

// 获取文章列表（只返回当前用户的文章）
function getArticles(){
    const currentUser = window.AuthSystem ? window.AuthSystem.getCurrentUser() : null;
    if (!currentUser) return [];
    
    const articles = JSON.parse(localStorage.getItem('articles') || '[]');
    return articles.filter(article => article.userId === currentUser.id);
}

// 获取所有已发布的文章
function getAllPublishedArticles() {
    const articles = JSON.parse(localStorage.getItem('articles') || '[]');
    return articles.filter(article => article.published).reverse();
}

// 预览文章
function previewArticleById(articleId) {
    const articles = JSON.parse(localStorage.getItem('articles') || '[]');
    const article = articles.find(a => a.id === articleId);
    
    if (article) {
        let preview = `标题: ${article.title}\n`;
        preview += `作者: ${article.author}\n`;
        preview += `创建时间: ${new Date(article.createdAt).toLocaleString()}\n`;
        preview += `\n${article.content}`;
        alert(preview);
    }
}

// 编辑文章
function editArticle(articleId) {
    const articles = JSON.parse(localStorage.getItem('articles') || '[]');
    const article = articles.find(a => a.id === articleId);
    
    if (article) {
        // 切换到编辑页面
        switchTab('write');
        
        // 填充表单
        document.getElementById('article-title').value = article.title;
        document.getElementById('article-author').value = article.author;
        document.getElementById('article-content').value = article.content;
        
        // 滚动到顶部
        document.getElementById('drum-tower-popup').scrollTop = 0;
    }
}

// 删除文章
function deleteArticle(articleId) {
    if (confirm('确定要删除这篇文章吗？')) {
        let articles = JSON.parse(localStorage.getItem('articles') || '[]');
        articles = articles.filter(a => a.id !== articleId);
        localStorage.setItem('articles', JSON.stringify(articles));
        
        // 重新加载文章列表
        loadMyArticles();
    }
}

// 更新布告栏
function updateBulletinBoard() {
    const container = document.getElementById('articles-list');
    if (!container) return;
    
    const articles = getAllPublishedArticles();
    
    if (articles.length === 0) {
        container.innerHTML = '<div class="no-articles">暂无文章</div>';
        return;
    }
    
    // 生成文章列表
    container.innerHTML = '';
    articles.forEach(article => {
        // 确保文章对象有必要的字段
        article.likes = article.likes || 0;
        article.comments = article.comments || [];
        article.favoritedBy = article.favoritedBy || [];
        
        const articleItem = document.createElement('div');
        articleItem.className = 'article-item';
        articleItem.setAttribute('data-id', article.id); // 添加data-id属性
        articleItem.style.cssText = `
            margin-bottom: 15px;
            padding: 15px;
            background: rgba(220, 230, 240, 0.5);
            border: 1px solid rgba(121, 85, 72, 0.3);
            cursor: pointer;
            transition: all 0.3s ease;
        `;
        
        // 检查当前用户是否已点赞
        const currentUser = window.AuthSystem ? window.AuthSystem.getCurrentUser() : null;
        const isLiked = currentUser && article.favoritedBy.includes(currentUser.id);
        
        articleItem.innerHTML = `
            <h4>${article.title}</h4>
            <p class="article-meta">作者: ${article.author} | 发布时间: ${new Date(article.createdAt).toLocaleString()}</p>
            <div class="article-content">
                <p>${article.content}</p>
                
                <!-- 评论区域 -->
                <div class="comments-section" style="margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(121, 85, 72, 0.2);">
                    <h5 style="margin-bottom: 10px; color: #795548;">评论</h5>
                    <div id="comments-${article.id}" style="margin-bottom: 10px;">
                        ${article.comments.map(comment => `
                            <div style="margin-bottom: 8px; padding: 8px; background: rgba(255, 255, 255, 0.3); border-radius: 4px;">
                                <span style="font-weight: bold; color: #795548;">${comment.author}:</span>
                                <span style="margin-left: 8px; color: #212121;">${comment.content}</span>
                                <span style="display: block; font-size: 0.8em; color: #795548; margin-top: 4px;">${new Date(comment.createdAt).toLocaleString()}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <input type="text" id="comment-input-${article.id}" placeholder="写下你的评论..." style="flex: 1; padding: 8px; border: 1px solid rgba(121, 85, 72, 0.3); background: rgba(255, 255, 255, 0.8);">
                        <button class="btn" onclick="addComment('${article.id}')">发表</button>
                    </div>
                </div>
            </div>
            <div class="article-actions">
                <button class="btn" onclick="likeArticle('${article.id}')">${isLiked ? '取消点赞' : '点赞'} (${article.likes})</button>
                <button class="btn" onclick="toggleComments('${article.id}')">评论 (${article.comments.length})</button>
                <button class="btn" onclick="toggleFavorite('${article.id}')">${isLiked ? '取消收藏' : '收藏'}</button>
            </div>
        `;
        
        // 点击展开/收起
        articleItem.addEventListener('click', function(e) {
            // 防止按钮、输入框点击时触发展开/收起
            if (e.target.closest('button') || e.target.closest('input') || e.target.closest('textarea')) {
                return;
            }
            const content = this.querySelector('.article-content');
            if (content.style.maxHeight === '0px' || content.style.maxHeight === '') {
                content.style.maxHeight = content.scrollHeight + 'px';
            } else {
                content.style.maxHeight = '0';
            }
        });
        
        container.appendChild(articleItem);
    });
}

// 点赞文章
function likeArticle(articleId) {
    const currentUser = window.AuthSystem ? window.AuthSystem.getCurrentUser() : null;
    if (!currentUser) {
        alert('请先登录');
        return;
    }
    
    let articles = JSON.parse(localStorage.getItem('articles') || '[]');
    const articleIndex = articles.findIndex(a => a.id === articleId);
    
    if (articleIndex !== -1) {
        const article = articles[articleIndex];
        article.likes = article.likes || 0;
        article.favoritedBy = article.favoritedBy || [];
        
        // 检查是否已点赞
        const isLiked = article.favoritedBy.includes(currentUser.id);
        
        if (isLiked) {
            // 取消点赞
            article.likes--;
            article.favoritedBy = article.favoritedBy.filter(id => id !== currentUser.id);
        } else {
            // 点赞
            article.likes++;
            article.favoritedBy.push(currentUser.id);
        }
        
        articles[articleIndex] = article;
        localStorage.setItem('articles', JSON.stringify(articles));
        
        // 更新界面
        updateBulletinBoard();
    }
}

// 添加评论
function addComment(articleId) {
    const currentUser = window.AuthSystem ? window.AuthSystem.getCurrentUser() : null;
    if (!currentUser) {
        alert('请先登录');
        return;
    }
    
    const commentInput = document.getElementById('comment-input-' + articleId);
    const commentContent = commentInput.value.trim();
    
    if (!commentContent) {
        alert('请输入评论内容');
        return;
    }
    
    let articles = JSON.parse(localStorage.getItem('articles') || '[]');
    const articleIndex = articles.findIndex(a => a.id === articleId);
    
    if (articleIndex !== -1) {
        const article = articles[articleIndex];
        article.comments = article.comments || [];
        
        // 添加评论
        article.comments.push({
            id: Date.now().toString(),
            author: currentUser.username,
            content: commentContent,
            createdAt: new Date().toISOString()
        });
        
        articles[articleIndex] = article;
        localStorage.setItem('articles', JSON.stringify(articles));
        
        // 清空输入框
        commentInput.value = '';
        
        // 更新界面
        updateBulletinBoard();
    }
}

// 切换评论显示
function toggleComments(articleId) {
    const commentsSection = document.querySelector(`[data-id="${articleId}"] .comments-section`);
    if (commentsSection) {
        if (commentsSection.style.display === 'none') {
            commentsSection.style.display = 'block';
        } else {
            commentsSection.style.display = 'none';
        }
    }
}

// 切换收藏状态
function toggleFavorite(articleId) {
    const currentUser = window.AuthSystem ? window.AuthSystem.getCurrentUser() : null;
    if (!currentUser) {
        alert('请先登录');
        return;
    }
    
    let articles = JSON.parse(localStorage.getItem('articles') || '[]');
    const articleIndex = articles.findIndex(a => a.id === articleId);
    
    if (articleIndex !== -1) {
        const article = articles[articleIndex];
        article.favoritedBy = article.favoritedBy || [];
        
        // 检查是否已收藏
        const isFavorited = article.favoritedBy.includes(currentUser.id);
        
        if (isFavorited) {
            // 取消收藏
            article.favoritedBy = article.favoritedBy.filter(id => id !== currentUser.id);
        } else {
            // 收藏
            article.favoritedBy.push(currentUser.id);
        }
        
        articles[articleIndex] = article;
        localStorage.setItem('articles', JSON.stringify(articles));
        
        // 更新界面
        updateBulletinBoard();
    }
}

// 显示我的收藏
function showMyFavorites() {
    const container = document.getElementById('articles-list');
    if (!container) return;
    
    const currentUser = window.AuthSystem ? window.AuthSystem.getCurrentUser() : null;
    if (!currentUser) {
        container.innerHTML = '<div class="no-articles">请先登录</div>';
        return;
    }
    
    const articles = JSON.parse(localStorage.getItem('articles') || '[]');
    const favoritedArticles = articles.filter(article => 
        article.favoritedBy && article.favoritedBy.includes(currentUser.id)
    );
    
    if (favoritedArticles.length === 0) {
        container.innerHTML = '<div class="no-articles">暂无收藏</div>';
        return;
    }
    
    // 生成收藏列表
    container.innerHTML = '';
    favoritedArticles.forEach(article => {
        const articleItem = document.createElement('div');
        articleItem.className = 'article-item';
        articleItem.setAttribute('data-id', article.id);
        articleItem.style.cssText = `
            margin-bottom: 15px;
            padding: 15px;
            background: rgba(220, 230, 240, 0.5);
            border: 1px solid rgba(121, 85, 72, 0.3);
            cursor: pointer;
            transition: all 0.3s ease;
        `;
        
        articleItem.innerHTML = `
            <h4>${article.title}</h4>
            <p class="article-meta">作者: ${article.author} | 发布时间: ${new Date(article.createdAt).toLocaleString()}</p>
            <div class="article-content">
                <p>${article.content}</p>
            </div>
            <div class="article-actions">
                <button class="btn" onclick="likeArticle('${article.id}')">取消点赞 (${article.likes || 0})</button>
                <button class="btn" onclick="toggleFavorite('${article.id}')">取消收藏</button>
            </div>
        `;
        
        // 点击展开/收起
        articleItem.addEventListener('click', function(e) {
            // 防止按钮点击时触发展开/收起
            if (e.target.closest('button')) {
                return;
            }
            const content = this.querySelector('.article-content');
            if (content.style.maxHeight === '0px' || content.style.maxHeight === '') {
                content.style.maxHeight = content.scrollHeight + 'px';
            } else {
                content.style.maxHeight = '0';
            }
        });
        
        container.appendChild(articleItem);
    });
}

// 加载文章
function loadArticle(articleId) {
    const article = articlesDatabase[articleId];
    if (article) {
        document.getElementById('poem-title').textContent = article.title;
        document.getElementById('poem-author').textContent = article.author;
        
        // 处理诗歌文本
        let textHTML = '';
        article.text.forEach(line => {
            textHTML += `<p style="margin: 10px 0; font-style: italic; font-size: 1.1em; font-family: 'STSong', 'SimSun', serif; color: #212121;">${line}</p>`;
        });
        document.getElementById('poem-text').innerHTML = textHTML;
        
        // 更新赏析
        const analysisContainer = document.getElementById('article-analysis');
        if (analysisContainer) {
            let analysisHTML = '<h3 style="margin-bottom: 10px; color: #795548; font-size: 1.1em;">文章赏析</h3>';
            article.analysis.forEach(line => {
                analysisHTML += `<p style="margin-bottom: 10px; color: #212121;">${line}</p>`;
            });
            analysisContainer.innerHTML = analysisHTML;
        }
        
        // 更新注释与译文
        const notesContainer = document.getElementById('article-notes');
        if (notesContainer) {
            let notesHTML = '<h3 style="margin-bottom: 10px; color: #795548; font-size: 1.1em;">注释与译文</h3>';
            notesHTML += '<div style="margin-bottom: 10px;">';
            notesHTML += '<h4 style="margin-bottom: 5px; color: #795548; font-size: 1em;">注释</h4>';
            notesHTML += '<ul style="list-style-type: none; padding-left: 0;">';
            article.notes.forEach(line => {
                notesHTML += `<li style="margin-bottom: 5px; color: #212121;">${line}</li>`;
            });
            notesHTML += '</ul>';
            notesHTML += '</div>';
            notesHTML += '<div>';
            notesHTML += '<h4 style="margin-bottom: 5px; color: #795548; font-size: 1em;">译文</h4>';
            notesHTML += `<p style="color: #212121;">${article.translation}</p>`;
            notesHTML += '</div>';
            notesContainer.innerHTML = notesHTML;
        }
    }
}

// 背景音乐控制
function toggleBackgroundMusic() {
    const audio = document.getElementById('background-music');
    const button = document.getElementById('bgm-toggle');
    
    if (audio.muted) {
        audio.muted = false;
        button.classList.add('active');
    } else {
        audio.muted = true;
        button.classList.remove('active');
    }
}

// 登录系统
let isLoggedIn = false;
let currentUser = null;

// 初始化登录系统
function initAuthSystem() {
    // 检查登录状态
    checkLoginStatus();
    
    // 绑定登录表单
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
    }
    
    // 绑定注册表单
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleRegister();
        });
    }
}

// 检查登录状态
function checkLoginStatus() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        isLoggedIn = true;
        hideAuthOverlay();
        unlockScene();
    } else {
        showAuthOverlay();
        lockScene();
    }
}

// 处理登录
function handleLogin() {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const message = document.getElementById('login-message');
    
    // 从localStorage获取用户数据
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        isLoggedIn = true;
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        message.className = 'auth-message success';
        message.textContent = '登录成功！';
        
        setTimeout(() => {
            hideAuthOverlay();
            unlockScene();
        }, 1000);
    } else {
        message.className = 'auth-message error';
        message.textContent = '账号或密码错误';
    }
}

// 处理注册
function handleRegister() {
    const username = document.getElementById('register-username').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    const message = document.getElementById('register-message');
    
    // 验证密码
    if (password.length < 6) {
        message.className = 'auth-message error';
        message.textContent = '密码长度至少为6位';
        return;
    }
    
    if (password !== confirmPassword) {
        message.className = 'auth-message error';
        message.textContent = '两次输入的密码不一致';
        return;
    }
    
    // 从localStorage获取用户数据
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // 检查账号是否已存在
    if (users.some(u => u.username === username)) {
        message.className = 'auth-message error';
        message.textContent = '账号已存在';
        return;
    }
    
    // 创建新用户
    const newUser = {
        id: Date.now().toString(),
        username: username,
        password: password
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    message.className = 'auth-message success';
    message.textContent = '注册成功！';
    
    // 自动登录
    setTimeout(() => {
        isLoggedIn = true;
        currentUser = newUser;
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        hideAuthOverlay();
        unlockScene();
    }, 1000);
}

// 显示登录蒙版
function showAuthOverlay() {
    const overlay = document.getElementById('auth-overlay');
    if (overlay) {
        overlay.classList.remove('hidden');
    }
}

// 隐藏登录蒙版
function hideAuthOverlay() {
    const overlay = document.getElementById('auth-overlay');
    if (overlay) {
        overlay.classList.add('hidden');
    }
}

// 切换登录注册标签
function switchAuthTab(tab) {
    if (tab === 'login') {
        document.getElementById('login-section').classList.remove('hidden');
        document.getElementById('register-section').classList.add('hidden');
    } else {
        document.getElementById('login-section').classList.add('hidden');
        document.getElementById('register-section').classList.remove('hidden');
    }
}

// 锁定场景（禁用3D交互）
function lockScene() {
    // 设置全局标志
    window.sceneLocked = true;
    
    // 禁用 canvas 交互
    const canvas = document.getElementById('canvas-container');
    if (canvas) {
        canvas.style.pointerEvents = 'none';
        canvas.style.opacity = '0.3';
    }
    
    // 弹窗的交互由CSS的.show类控制，不需要在这里设置
    
    console.log('场景已锁定，等待登录');
}

// 解锁场景（启用3D交互）
function unlockScene() {
    // 设置全局标志
    window.sceneLocked = false;
    
    // 启用 canvas 交互
    const canvas = document.getElementById('canvas-container');
    if (canvas) {
        canvas.style.pointerEvents = 'auto';
        canvas.style.opacity = '1';
    }
    
    // 弹窗的交互由CSS的.show类控制，不需要在这里设置
    
    console.log('场景已解锁，欢迎', currentUser ? currentUser.username : '访客');
}

// 退出登录
function logout() {
    isLoggedIn = false;
    currentUser = null;
    localStorage.removeItem('currentUser');
    showAuthOverlay();
    lockScene();
}

// 导出登录系统到全局
window.AuthSystem = {
    isLoggedIn: () => isLoggedIn,
    getCurrentUser: () => currentUser,
    logout: logout,
    checkLoginStatus: checkLoginStatus,
    showAuthOverlay: showAuthOverlay,
    hideAuthOverlay: hideAuthOverlay,
    switchAuthTab: switchAuthTab
};

// 初始化
window.onload = function() {
    init();
    animate();
};