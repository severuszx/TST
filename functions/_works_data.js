export const WORKS = [
  {
    id: 'haizhi',
    index: '01',
    kind: '实时 3D 场景',
    title: '汐岸站',
    en: 'THE TIDE TERMINUS',
    summary: '浸没在浅海中的铁路、日式海边车站与观光列车，延伸至海天交界处。场景包含晴昼、黄昏、蓝调、星夜、细雨五种天气，六组镜头与自动运镜、摄影模式及程序化环境声景，全部代码与资源内嵌在单个 HTML 文件中，可离线运行。',
    model: 'DeepSeek-V4.1 harness',
    date: '2026-12-14',
    effort: 'MAX',
    tokens: '915.2M Token',
    runtime: 'Three.js r128 · WebGL',
    size: '877 KB',
    preview: '/works/haizhi',
    source: '/works/haizhi?download=1',
    note: '展示版站名、线路与相邻站已替换为站内设定，提示词与源文件中的名称保持一致。',
    prompt: `汐岸站 · THE TIDE TERMINUS

一、项目目标与美术风格

你是一名顶尖的游戏环境美术师、3D 建模师、技术美术专家及实时渲染工程师。

请设计并开发一个以海上列车与海边车站为主题的高品质、可交互的实时 3D 场景，最终交付单个完整、可离线运行的 HTML 文件。

核心风格为高品质日式二次元开放世界游戏美学，融合动画电影般的色彩、精致的日式建筑、艺术化写实建模、通透的自然环境与电影级光影。

美术关键词：

· Anime Open World Environment
· Japanese Anime Aesthetics
· Anime Stylized Realism
· Cinematic Environmental Art
· Dreamlike Coastal Landscape
· Atmospheric Lighting
· High Fidelity Real-time Rendering

画面应当清新、浪漫、梦幻、通透、精致且富有生命力。强调二次元场景特有的理想化色彩、细腻光影与浪漫氛围，而非单纯的照片级写实、低多边形或欧美卡通风格。

二、场景设计与构图

主题：驶向海天尽头的列车。场景用于 The Slow Tide（TST）服务器官网的 AI 作品展示，车站定名「汐岸站」（THE TIDE TERMINUS），线路为「汐岸线」，相邻站为「听潮」与「远帆」。

一条浸没于清澈浅海中的铁路，从被鲜花与海风环绕的精致小站出发，延伸至遥远的海天交界处。优雅的电车缓缓驶过海面，阳光照耀着车窗，樱花随风飘落，远方灯塔静静伫立。

将整个场景设计成一幅可以自由探索的动态二次元风景画。

· 前景： 透明浅海、水下铁轨、沙纹、礁石、漂浮花瓣与细碎波光。
· 中景： 复古海上列车、精致的日式车站、繁茂樱花树、站台雨棚、鲜花与架空电线。
· 远景： 辽阔海洋、灯塔、岛屿、帆船、巨大积云、飞鸟与淡蓝色远山。

注重电影级构图、视觉中心、透视关系、空间留白及远近层次。上述元素仅作为创作参考，可以自由增删、重新设计，以整体美感为最高标准。

三、精细建模与环境细节

打造具有二次元游戏美术特色、兼具浪漫气质与精致工业设计的海上列车和车站。

· 列车： 优美的车身轮廓、圆润曲面、精细倒角、透明车窗、金属装饰、车灯、车门、机械结构及温馨的车厢内部。可采用翡翠绿、象牙白、香槟金等配色，也可自主设计。
· 车站： 融合日式海岸建筑与复古铁路建筑美学，拥有精致的屋顶、雨棚、桁架、站台、长椅、站牌、时钟及富有生活气息的装饰。
· 铁路： 精细制作钢轨、枕木、道床、电线杆及接触网，使铁路自然延伸至海天之间。
· 植被： 自然弯曲的树干、丰富的枝条、层次细腻的樱花花冠、海边野花与自然植被。
· 环境： 适当加入旅行海报、风铃、花篮、咖啡窗口、旅行箱等具有日式生活感与环境叙事的细节。

所有模型应具有自然比例、丰富轮廓和精细材质，经得起近距离观察。避免基础几何体的生硬拼接与廉价塑料质感。

四、海洋、天空与光影渲染

海洋是整个作品的视觉灵魂，也是最高渲染优先级。

通过自定义 Shader 或其他高级渲染技术，实现清澈透明的海水、多层动态波浪、菲涅尔反射、折射、深度渐变、动态水下焦散、阳光高光、岸边泡沫及列车行驶产生的水花和尾迹。

水下铁轨、枕木与沙地应清晰可见。近处海水如宝石般通透，远处逐渐过渡为深邃蔚蓝。

天空采用富有日式动画电影特色的蔚蓝天空、巨大积云、柔和大气散射与自然远景薄雾。

强调二次元环境美术中的理想化光影：

· 明亮通透的环境光与柔和阴影。
· 丰富且协调的色彩层次。
· 细腻的材质反射与表面高光。
· 温暖阳光与清澈冷色海洋的对比。
· 适度的环境光遮蔽、泛光、色调映射及电影级后处理。

整体画面应具有精致、明亮、鲜活的动画电影质感，避免过曝、过度饱和、死黑阴影和粗糙的纯色材质。

五、动态世界与环境变化

让整个世界始终具有生命力。

实现自然流畅的列车进站、减速、停车、开关车门及离站动画，并与轨道、车轮、水花及尾迹保持协调。

加入动态海浪、樱花飘落、植物摇曳、云层移动、海鸟飞翔及其他能够提升沉浸感的环境细节。

鼓励设计晴朗午后、浪漫黄昏、蓝调时分、繁星夜晚、朦胧细雨等不同环境氛围，使天空、海水、光照及建筑灯光产生协调变化。

即使用户不进行任何操作，整个场景也应该像一部持续播放的唯美日式动画电影。

六、镜头、交互与界面

精心设计具有惊艳视觉效果的默认镜头，并提供自由旋转、缩放、平移、预设镜头切换及自动电影运镜。

可以加入站台漫步、列车跟随、车厢观景、鸟瞰视角、天气切换、摄影模式及环境音效等沉浸式体验。

采用全屏场景与极简精致的游戏摄影模式 UI，结合优雅字体、半透明玻璃、细腻线条及流畅交互动画，尽可能减少对场景的遮挡。

所有功能以实际体验为准，不必为了追求数量而牺牲画面品质。

七、技术交付与质量要求

使用 Three.js、WebGL 或其他适合的实时三维渲染技术，充分发挥程序化建模、自定义几何体、GLSL Shader、程序化纹理、实例化渲染、粒子系统及高级光影技术的能力。

最终交付单个完整 HTML 文件，所有必要代码与资源均内嵌，无需 CDN、网络连接、本地服务器或额外安装环境，双击即可运行。

禁止使用静态图片冒充三维场景，禁止粗糙几何体堆砌、单调水面、比例失调、模型穿插、无效交互及未完成代码。

充分发挥艺术创作自由，允许主动调整布局、配色、建筑、自然景观与技术方案。

艺术完成度优先于功能数量，精细程度优先于元素数量，整体美感优先于机械执行需求。

如果具备浏览器运行能力，主动检查实际渲染画面并进行迭代精修，不要在完成基础模型后就结束开发。

以高品质日式二次元开放世界游戏宣传画面为视觉标准，以动画电影为审美参考，打造一个令人惊艳、心生向往、值得驻足欣赏的海上幻想世界。

让每一个精心设计的镜头都具有成为高清桌面壁纸的潜力。

直接完成项目并交付最终 HTML 文件。`
  }

  ,
  {
    id: 'pelican',
    index: '02',
    kind: '开放世界 3D 游戏',
    title: '鹈鹕风云',
    en: 'PELICAN VICE',
    summary: '在落日湾海岸大道骑行，贴车抢夺其他鹈鹕的自行车、飞踢车主、甩开鹈鹕巡警，再把赃款送入鹈鹕信托入账。原创鹈鹕角色、海岸城市、程序化车辆与原创配乐，支持键盘鼠标与触屏操作，全部代码与资源内嵌在单个 HTML 文件中，可离线运行。',
    model: 'DeepSeek-V4.1 harness',
    date: '2027-01-01',
    effort: 'MAX',
    tokens: '200M Token',
    runtime: 'Three.js · WebGL',
    size: '478 KB',
    preview: '/works/pelican',
    source: '/works/pelican?download=1',
    note: '作品内角色、城市与配乐均为原创，界面与文案支持中英文双语，默认中文。',
    prompt: `Make Pelican Vice, a funny, high-resolution 3D game about a pelican riding a bicycle, stealing bikes from other pelicans and kicking them clean off the ground. Give it the sun-soaked, free-roaming energy of GTA 5 with an original cast, city, look and soundtrack. Start me in the street, already on a bike, close enough to spot my first victim.
Make a ride down the coast worth taking even when I'm behaving myself. Frame the pelican and bicycle clearly against a lively beach boulevard with palms, the ocean, a pier and a skyline. Give the birds swagger, great beaks and different rides. Let me turn down side streets, chase a faster bike, pull alongside and grab it, or send the rider tumbling in a spray of feathers. Make the getaways as funny as the thefts. Let the local patrol give chase, and give me a way to lose them and try for a bigger haul.
Make pedalling, steering, braking, boosting, kicking and switching bikes feel immediate. Let me play the whole game with a mouse and keyboard or on a touchscreen. W and Up ride forward, S and Down brake or back up, A and Left turn left, D and Right turn right. Keep the steering true to the rider's point of view on every turn. Make the next move legible without blocking the view.
Go beyond a driving demo. Give the ride convincing weight, lively animation, satisfying sounds, real consequences and a reason to go for one more run. Carry the same care through the quieter moments, the chase, a bust, the pause menu and the restart, on a big screen or a phone.
The game supports both Chinese and English, mainly in Chinese`
  }
];
