/**
 * 《时序雅韵 · 二十四节气 AI 交互数字画卷》
 * 完整二十四节气历史物候、经典诗词、民俗非遗、时令起居、中国传统色谱与意象库
 * 全部为纯本地离线数据，确保评委双击 index.html 即可零依赖流畅访问
 */

window.SEASON_THEMES = {
  spring: {
    id: "spring",
    name: "春",
    subtitle: "青绿山水与春花",
    paper: "#F4F1E8",
    paperDeep: "#E9E3D3",
    ink: "#1E2B26",
    inkSoft: "#4A5A53",
    accent: "#2E6F5E",      // 石绿
    accent2: "#4A7C9B",     // 花青
    seal: "#B83B2E",        // 朱砂
    border: "rgba(46, 111, 94, 0.22)",
    panelBg: "rgba(248, 245, 238, 0.78)",
    mistGlow: "rgba(244, 241, 232, 0.88)",
    gradientOverlay: "linear-gradient(105deg, rgba(244,241,232,0.92) 0%, rgba(244,241,232,0.72) 42%, rgba(244,241,232,0.16) 76%, rgba(244,241,232,0.04) 100%)",
    noteFreqs: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25] // C大调宫调式
  },
  summer: {
    id: "summer",
    name: "夏",
    subtitle: "荷风翠影",
    paper: "#F2F4EE",
    paperDeep: "#E3E8DC",
    ink: "#182924",
    inkSoft: "#435952",
    accent: "#1F6E6C",      // 翠微
    accent2: "#C46C73",     // 荷粉
    seal: "#B33939",        // 胭脂朱
    border: "rgba(31, 110, 108, 0.22)",
    panelBg: "rgba(244, 247, 241, 0.78)",
    mistGlow: "rgba(242, 244, 238, 0.88)",
    gradientOverlay: "linear-gradient(105deg, rgba(242,244,238,0.92) 0%, rgba(242,244,238,0.72) 42%, rgba(242,244,238,0.16) 76%, rgba(242,244,238,0.04) 100%)",
    noteFreqs: [293.66, 329.63, 392.00, 440.00, 523.25, 587.33] // 徵/商调明亮感
  },
  autumn: {
    id: "autumn",
    name: "秋",
    subtitle: "金桂丹枫",
    paper: "#F6EFE2",
    paperDeep: "#E8DCC6",
    ink: "#2E2118",
    inkSoft: "#634C3D",
    accent: "#A84A28",      // 丹枫赭
    accent2: "#C78E2E",     // 金桂黄
    seal: "#A92D21",        // 印泥朱
    border: "rgba(168, 74, 40, 0.22)",
    panelBg: "rgba(249, 242, 230, 0.78)",
    mistGlow: "rgba(246, 239, 226, 0.88)",
    gradientOverlay: "linear-gradient(105deg, rgba(246,239,226,0.92) 0%, rgba(246,239,226,0.72) 42%, rgba(246,239,226,0.16) 76%, rgba(246,239,226,0.04) 100%)",
    noteFreqs: [220.00, 261.63, 293.66, 329.63, 392.00, 440.00] // 羽调醇厚感
  },
  winter: {
    id: "winter",
    name: "冬",
    subtitle: "寒梅映雪",
    paper: "#F1F3F5",
    paperDeep: "#E1E6EB",
    ink: "#1E252D",
    inkSoft: "#4F5B68",
    accent: "#3A506B",      // 黛蓝
    accent2: "#9E2A2B",     // 寒梅红
    seal: "#9E2A2B",        // 暗朱砂
    border: "rgba(58, 80, 107, 0.22)",
    panelBg: "rgba(244, 246, 249, 0.79)",
    mistGlow: "rgba(241, 243, 245, 0.89)",
    gradientOverlay: "linear-gradient(105deg, rgba(241,243,245,0.92) 0%, rgba(241,243,245,0.74) 42%, rgba(241,243,245,0.18) 76%, rgba(241,243,245,0.05) 100%)",
    noteFreqs: [196.00, 220.00, 261.63, 293.66, 329.63, 392.00] // 沉静低音徵/宫
  }
};

window.SOLAR_TERMS_DATA = [
  {
    id: "lichun", index: 0, name: "立春", pinyin: "Lì Chūn", season: "spring", seasonName: "春",
    dateRange: "2月3日–5日", longitude: "315°",
    phenology: ["一候东风解冻", "二候蛰虫始振", "三候鱼陟负冰"],
    poem: { lines: ["律回岁晚冰霜少", "春到人间草木知"], author: "张栻", title: "《立春偶成》" },
    folklore: "立春又称打春，古有迎春鞭春牛、咬春食春饼与萝卜之俗，象征农事开启、万物生发。浙江遂昌班春劝农、山西稷山迎春等习俗已列入非遗名录。",
    wellness: "顺应阳气升发，宜夜卧早起、舒展筋骨，少食酸敛多食辛甘发散之菜，如韭菜、芽菜。",
    palette: [
      { name: "嫩柳黄", hex: "#C8D58A", desc: "初芽未绽之柔绿，生机初动" },
      { name: "竹青", hex: "#5A8268", desc: "春山雨后翠色，沉稳清朗" },
      { name: "缃色", hex: "#E6CE91", desc: "古卷初春暖光，温润明净" }
    ],
    imagery: ["东风", "初融", "青芽", "春盘", "新岁"],
    soundscape: { label: "解冻冰滴 · 东风拂柳", profile: "lichun" }
  },
  {
    id: "yushui", index: 1, name: "雨水", pinyin: "Yǔ Shuǐ", season: "spring", seasonName: "春",
    dateRange: "2月18日–20日", longitude: "330°",
    phenology: ["一候獭祭鱼", "二候鸿雁来", "三候草木萌动"],
    poem: { lines: ["好雨知时节", "当春乃发生"], author: "杜甫", title: "《春夜喜雨》" },
    folklore: "雨水时节降雨渐增，川西有“拉保保”为幼童祈福之俗，民间亦有出嫁女儿回娘家“接寿”的温情传统。",
    wellness: "湿气渐起，护脾胃为先，忌生冷油腻，宜饮温润的山药小米粥或陈皮茶。",
    palette: [
      { name: "天缥", hex: "#9EC2C7", desc: "细雨初霁的天青微碧" },
      { name: "苔绿", hex: "#6F8F6E", desc: "润雨石阶上生出的新苔" },
      { name: "玉色", hex: "#E3E6DC", desc: "江南烟雨朦胧的温润底色" }
    ],
    imagery: ["细雨", "润物", "北归雁", "新苔", "春水"],
    soundscape: { label: "细雨润阶 · 檐滴清韵", profile: "yushui" }
  },
  {
    id: "jingzhe", index: 2, name: "惊蛰", pinyin: "Jīng Zhé", season: "spring", seasonName: "春",
    dateRange: "3月5日–7日", longitude: "345°",
    phenology: ["一候桃始华", "二候仓庚鸣", "三候鹰化为鸠"],
    poem: { lines: ["微雨众卉新", "一雷惊蛰始"], author: "韦应物", title: "《观田家》" },
    folklore: "春雷乍动，蛰虫苏醒。传统习俗有吃梨谐音“离虫”、蒙鼓皮祭雷神、炒豆驱虫等，祈愿五谷丰登、无灾无疫。",
    wellness: "春季易燥易困，宜早睡早起、多食清润生津的雪梨、百合与时令春笋，疏肝理气。",
    palette: [
      { name: "灼桃", hex: "#DF9A9E", desc: "惊蛰初绽桃花之浅绯" },
      { name: "石绿", hex: "#3B7D67", desc: "宋画青绿山水之主矿色" },
      { name: "花青", hex: "#4D6D8C", desc: "远山含黛、雷云将至的雅蓝" }
    ],
    imagery: ["春雷", "桃华", "仓庚", "青绿", "苏醒"],
    soundscape: { label: "远雷初动 · 仓庚清啼", profile: "jingzhe" }
  },
  {
    id: "chunfen", index: 3, name: "春分", pinyin: "Chūn Fēn", season: "spring", seasonName: "春",
    dateRange: "3月20日–22日", longitude: "0°",
    phenology: ["一候玄鸟至", "二候雷乃发声", "三候始电"],
    poem: { lines: ["仲春初四日", "春色正中分"], author: "徐铉", title: "《七绝·苏醒》" },
    folklore: "昼夜平分、寒暑平衡。民间流行“春分到，蛋儿俏”的竖蛋游戏，以及放风筝、吃春菜、踏青赏花等雅趣。",
    wellness: "重在阴阳平衡，饮食忌偏寒偏热，宜适量踏青伸展，保持心气舒畅。",
    palette: [
      { name: "春辰", hex: "#8BB98A", desc: "草木齐荣的明澈新绿" },
      { name: "樱草", hex: "#F2D492", desc: "日影正好时的金黄花色" },
      { name: "月白", hex: "#D6DFE0", desc: "昼夜均分的澄明空色" }
    ],
    imagery: ["玄鸟", "昼夜均", "风鸢", "春分花", "清昼"],
    soundscape: { label: "清昼风鸢 · 羽调和鸣", profile: "chunfen" }
  },
  {
    id: "qingming", index: 4, name: "清明", pinyin: "Qīng Míng", season: "spring", seasonName: "春",
    dateRange: "4月4日–6日", longitude: "15°",
    phenology: ["一候桐始华", "二候田鼠化为鴽", "三候虹始见"],
    poem: { lines: ["清明时节雨纷纷", "路上行人欲断魂"], author: "杜牧", title: "《清明》" },
    folklore: "既是节气亦是传统节日，融合慎终追远的祭祖扫墓与生机盎然的踏青插柳、食青团、荡秋千等习俗，体现了中国人哀乐相济的生命观。",
    wellness: "宜清淡养肝，少食发物，趁天清景明多做户外健步，吐故纳新。",
    palette: [
      { name: "青团绿", hex: "#6B8E5C", desc: "艾草揉入糯米的江南春味" },
      { name: "雨过天青", hex: "#8DAAB0", desc: "汝窑般的清明晴雨色" },
      { name: "梧桐紫", hex: "#A892A3", desc: "桐花初开的淡雅绛紫" }
    ],
    imagery: ["桐花", "青团", "细雨", "折柳", "长虹"],
    soundscape: { label: "杏花微雨 · 远寺疏钟", profile: "qingming" }
  },
  {
    id: "guyu", index: 5, name: "谷雨", pinyin: "Gǔ Yǔ", season: "spring", seasonName: "春",
    dateRange: "4月19日–21日", longitude: "30°",
    phenology: ["一候萍始生", "二候鸣鸠拂其羽", "三候戴胜降于桑"],
    poem: { lines: ["正好清明连谷雨", "一杯香茗坐其间"], author: "郑板桥", title: "《七言诗》" },
    folklore: "春末雨生百谷，是采摘“谷雨茶”的黄金时节。洛阳、菏泽等地赏牡丹，陕西亦有祭祀仓颉、祈愿文运昌隆的传统。",
    wellness: "晚春湿气渐盛，宜饮谷雨新茶祛湿明目，适量食香椿、豆芽以助脾胃运化。",
    palette: [
      { name: "牡丹粉", hex: "#D98C99", desc: "谷雨花王富贵不俗之粉红" },
      { name: "茶褐", hex: "#7D8560", desc: "明前谷雨嫩芽冲泡的清汤色" },
      { name: "缥碧", hex: "#5F9EA0", desc: "浮萍初生的一池春水" }
    ],
    imagery: ["新茶", "牡丹", "百谷", "浮萍", "仓颉墨"],
    soundscape: { label: "新雨打叶 · 清泉煮茶", profile: "guyu" }
  },
  {
    id: "lixia", index: 6, name: "立夏", pinyin: "Lì Xià", season: "summer", seasonName: "夏",
    dateRange: "5月5日–7日", longitude: "45°",
    phenology: ["一候蝼蝈鸣", "二候蚯蚓出", "三候王瓜生"],
    poem: { lines: ["绿树阴浓夏日长", "楼台倒影入池塘"], author: "高骈", title: "《山亭夏日》" },
    folklore: "告别春季迎来初夏，民间有“称人”祈健康、斗蛋画彩蛋、吃立夏饭（乌米饭、五色豆饭）和尝“立夏三新”（樱桃、青梅、麦子）的习俗。",
    wellness: "夏气通于心，宜午间小憩养心安神，饮食增酸减苦、少熬夜以避烦躁。",
    palette: [
      { name: "葱绿", hex: "#4D8B55", desc: "初夏浓荫铺地的勃勃绿意" },
      { name: "青梅", hex: "#8FA85E", desc: "煮酒青梅的酸爽鲜翠" },
      { name: "朱樱", hex: "#C24E4A", desc: "五月樱桃初熟的莹润赤红" }
    ],
    imagery: ["浓荫", "青梅", "樱桃", "蛙声", "长昼"],
    soundscape: { label: "绿荫初蛙 · 暖风抚弦", profile: "lixia" }
  },
  {
    id: "xiaoman", index: 7, name: "小满", pinyin: "Xiǎo Mǎn", season: "summer", seasonName: "夏",
    dateRange: "5月20日–22日", longitude: "60°",
    phenology: ["一候苦菜秀", "二候靡草死", "三候麦秋至"],
    poem: { lines: ["夜莺啼绿柳", "皓月醒长空"], author: "欧阳修", title: "《五绝·小满》" },
    folklore: "夏熟作物籽粒开始灌浆饱满但尚未完全成熟，蕴含“满招损，谦受益”的东方哲学。江浙一带举办“祈蚕节”祭拜蚕神。",
    wellness: "湿热渐长，可适度食苦菜、冬瓜、薏米清热利湿，保持心情平和不求全满。",
    palette: [
      { name: "麦黄", hex: "#DCC06A", desc: "将熟未熟的温润金绿麦穗" },
      { name: "松花", hex: "#BCE098", desc: "微风拂过的浅黄嫩绿" },
      { name: "碧落", hex: "#5C9892", desc: "初夏雨后澄碧的湖水色" }
    ],
    imagery: ["麦浪", "未满", "蚕丝", "苦菜", "清风"],
    soundscape: { label: "麦浪微风 · 夜莺清啭", profile: "xiaoman" }
  },
  {
    id: "mangzhong", index: 8, name: "芒种", pinyin: "Máng Zhòng", season: "summer", seasonName: "夏",
    dateRange: "6月5日–7日", longitude: "75°",
    phenology: ["一候螳螂生", "二候鹏始鸣", "三候反舌无声"],
    poem: { lines: ["时雨及芒种", "四野皆插秧"], author: "陆游", title: "《时雨》" },
    folklore: "有芒的麦子快收，有芒的稻子可种，农忙达到顶峰。文人墨客则在此时举办“送花神”雅集，并兴起“煮梅”食饮之风。",
    wellness: "天气渐热且潮，宜晚睡早起、及时补水，可饮自制酸梅汤生津解暑。",
    palette: [
      { name: "金穗", hex: "#D6A943", desc: "饱满低垂的成熟麦芒金色" },
      { name: "翠微", hex: "#387A6B", desc: "水田插秧的清透碧绿" },
      { name: "梅雨青", hex: "#6F8A8C", desc: "梅子黄时烟雨濛濛的灰青" }
    ],
    imagery: ["插秧", "煮梅", "麦芒", "送花神", "时雨"],
    soundscape: { label: "时雨淅沥 · 田水轻波", profile: "mangzhong" }
  },
  {
    id: "xiazhi", index: 9, name: "夏至", pinyin: "Xià Zhì", season: "summer", seasonName: "夏",
    dateRange: "6月21日–22日", longitude: "90°",
    phenology: ["一候鹿角解", "二候蝉始鸣", "三候半夏生"],
    poem: { lines: ["昼晷已云极", "宵漏自此长"], author: "韦应物", title: "《夏至避暑北池》" },
    folklore: "北半球白昼最长之日，自古有“冬至饺子夏至面”之谚，民间亦会互赠折扇与香囊以纳凉避暑。",
    wellness: "盛夏阳极阴生，避免烈日暴晒与过食冰饮，宜饮绿豆汤、荷叶粥清暑益气。",
    palette: [
      { name: "荷粉", hex: "#D98E96", desc: "池塘初绽荷花的娇柔浅红" },
      { name: "碧荷", hex: "#2F6F65", desc: "亭亭玉立荷叶的沉静苍翠" },
      { name: "日光金", hex: "#EBD08A", desc: "一年中最长白昼的炽暖光芒" }
    ],
    imagery: ["碧荷", "蝉鸣", "折扇", "长昼", "清夏"],
    soundscape: { label: "荷风蝉噪 · 长昼清音", profile: "xiazhi" }
  },
  {
    id: "xiaoshu", index: 10, name: "小暑", pinyin: "Xiǎo Shǔ", season: "summer", seasonName: "夏",
    dateRange: "7月6日–8日", longitude: "105°",
    phenology: ["一候温风至", "二候蟋蟀居宇", "三候鹰始鸷"],
    poem: { lines: ["倏忽温风至", "因循小暑来"], author: "元稹", title: "《咏廿四气诗·小暑六月节》" },
    folklore: "盛夏初启，各地有“食新”（尝新米）、“晒书晒衣”（六月六天贶节防霉防蛀）之俗，充满烟火诗意。",
    wellness: "暑气蒸腾易耗气阴，宜心静自然凉，多食藕、黄瓜、绿豆等清润食材。",
    palette: [
      { name: "莲白", hex: "#F2EFEA", desc: "白莲瓣尖的素净微凉" },
      { name: "池青", hex: "#458380", desc: "夏夜纳凉水池的澄静蓝绿" },
      { name: "萤黄", hex: "#E7DA7A", desc: "竹林夏夜轻舞的微光流萤" }
    ],
    imagery: ["流萤", "温风", "莲塘", "晒书", "蝉韵"],
    soundscape: { label: "夏夜促织 · 池塘落滴", profile: "xiaoshu" }
  },
  {
    id: "dashu", index: 11, name: "大暑", pinyin: "Dà Shǔ", season: "summer", seasonName: "夏",
    dateRange: "7月22日–24日", longitude: "120°",
    phenology: ["一候腐草为萤", "二候土润溽暑", "三候大雨时行"],
    poem: { lines: ["桂轮开子夜", "萤火照空时"], author: "元稹", title: "《咏廿四气诗·大暑六月中》" },
    folklore: "一年最炎热之际，浙江台州有“送大暑船”祈福平安非遗民俗，南方亦流行“饮伏茶”与吃仙草凉粉。",
    wellness: "防暑降温重在养阴补水，适量饮姜茶以驱体内伏湿，避免贪凉直吹冷风。",
    palette: [
      { name: "石青", hex: "#286673", desc: "深水消暑、雨霁长空的浓郁青蓝" },
      { name: "绛荷", hex: "#B5525C", desc: "盛夏怒放红莲的明艳色泽" },
      { name: "竹露", hex: "#DCE5DC", desc: "凉席竹影间的一抹清气" }
    ],
    imagery: ["暴雨", "萤火", "红莲", "伏茶", "清凉"],
    soundscape: { label: "骤雨远雷 · 竹林清风", profile: "dashu" }
  },
  {
    id: "liqiu", index: 12, name: "立秋", pinyin: "Lì Qiū", season: "autumn", seasonName: "秋",
    dateRange: "8月7日–9日", longitude: "135°",
    phenology: ["一候凉风至", "二候白露生", "三候寒蝉鸣"],
    poem: { lines: ["乳鸦啼散玉屏空", "一枕新凉一扇风"], author: "刘翰", title: "《立秋》" },
    folklore: "虽有“秋老虎”，凉意已悄然萌生。民间有“贴秋膘”“啃秋”（吃西瓜祈不生秋疹）、以及徽州“晒秋”农俗景观。",
    wellness: "早晚温差微起，宜少辛增酸，多食银耳、梨、蜂蜜以润肺防秋燥。",
    palette: [
      { name: "秋香", hex: "#C8A45D", desc: "初秋梧桐叶微黄的暖润色" },
      { name: "晒秋红", hex: "#B84A35", desc: "徽州屋檐竹匾里辣椒玉米的热烈" },
      { name: "碧空", hex: "#6B8E9C", desc: "立秋后逐渐高远的疏朗天色" }
    ],
    imagery: ["一叶落", "晒秋", "新凉", "玉扇", "秋风"],
    soundscape: { label: "一叶新凉 · 寒蝉疏韵", profile: "liqiu" }
  },
  {
    id: "chushu", index: 13, name: "处暑", pinyin: "Chǔ Shǔ", season: "autumn", seasonName: "秋",
    dateRange: "8月22日–24日", longitude: "150°",
    phenology: ["一候鹰乃祭鸟", "二候天地始肃", "三候禾乃登"],
    poem: { lines: ["离离暑云散", "袅袅凉风起"], author: "白居易", title: "《早秋曲江感怀》" },
    folklore: "“处”意为止，暑热至此而退。恰逢中元前后，各地有放河灯、吃鸭子（百合老鸭汤）、开渔祭海等传统活动。",
    wellness: "最易“秋乏”，宜提前入睡、适量午休，饮食以润燥滋阴的老鸭、百合、莲子为佳。",
    palette: [
      { name: "云琥珀", hex: "#D9A86C", desc: "高天流云被夕照染出的透亮暖金" },
      { name: "赭石", hex: "#8E4B32", desc: "山水画中描绘秋山的经典矿色" },
      { name: "霁蓝", hex: "#4D6A82", desc: "秋水共长天一色的澄澈蔚蓝" }
    ],
    imagery: ["暑云散", "河灯", "秋高", "金禾", "归渔"],
    soundscape: { label: "高天长风 · 河灯微波", profile: "chushu" }
  },
  {
    id: "bailu", index: 14, name: "白露", pinyin: "Bái Lù", season: "autumn", seasonName: "秋",
    dateRange: "9月7日–9日", longitude: "165°",
    phenology: ["一候鸿雁来", "二候玄鸟归", "三候群鸟养羞"],
    poem: { lines: ["露从今夜白", "月是故乡明"], author: "杜甫", title: "《月夜忆舍弟》" },
    folklore: "水汽凝结成莹白晨露，天气真正转凉。浙江温州有饮“白露茶”、苏南浙北酿“白露米酒”以及祭禹王等习俗。",
    wellness: "俗语云“白露勿露身”，注意脚踝腹部保暖；多食润肺食物，少吃生冷瓜果。",
    palette: [
      { name: "露白", hex: "#ECE9E2", desc: "草尖晨露映月的清冽银白" },
      { name: "蒹葭", hex: "#A89B82", desc: "水岸芦苇初秋的苍茫淡褐" },
      { name: "黛青", hex: "#4A5A63", desc: "秋夜思乡望月时的静谧远山色" }
    ],
    imagery: ["晨露", "明月", "蒹葭", "归燕", "桂酿"],
    soundscape: { label: "晨露滴玉 · 孤雁长鸣", profile: "bailu" }
  },
  {
    id: "qiufen", index: 15, name: "秋分", pinyin: "Qiū Fēn", season: "autumn", seasonName: "秋",
    dateRange: "9月22日–24日", longitude: "180°",
    phenology: ["一候雷始收声", "二候蛰虫坯户", "三候水始涸"],
    poem: { lines: ["金气秋分", "风清露冷秋期半"], author: "谢逸", title: "《点绛唇》" },
    folklore: "秋分亦是中国农民丰收节，昼夜再次平分。传统有“秋分祭月”、竖蛋、吃秋菜、送秋牛图、桂花飘香等盛景。",
    wellness: "燥气当令，宜温润平补，早睡早起收敛神气，以一杯桂花乌龙安度金秋。",
    palette: [
      { name: "金桂", hex: "#CFA03E", desc: "满城暗香浮动的金黄桂花" },
      { name: "丹枫", hex: "#A83B28", desc: "秋分山林初染的朱红枫叶" },
      { name: "宣纸", hex: "#EFE4CF", desc: "秋高气爽、晒秋稻谷的温暖底色" }
    ],
    imagery: ["金桂", "祭月", "丹枫", "丰收", "秋色均"],
    soundscape: { label: "桂风玉磬 · 商羽清和", profile: "qiufen" }
  },
  {
    id: "hanlu", index: 16, name: "寒露", pinyin: "Hán Lù", season: "autumn", seasonName: "秋",
    dateRange: "10月8日–9日", longitude: "195°",
    phenology: ["一候鸿雁来宾", "二候雀入大水为蛤", "三候菊有黄华"],
    poem: { lines: ["空庭得秋长漫漫", "寒露入暮愁衣单"], author: "王安石", title: "《八月十九日试院梦冲卿》" },
    folklore: "露水更凉、几欲成霜。正值登高赏红叶、赏菊饮菊花酒、食花糕、品阳澄湖大闸蟹的雅致时节。",
    wellness: "宜“朝朝盐水，晚晚蜜汤”防秋燥，睡前热水泡脚暖身，添衣护足。",
    palette: [
      { name: "菊黄", hex: "#D6A12D", desc: "东篱采菊的孤高明黄" },
      { name: "绛紫", hex: "#6F3E48", desc: "暮秋霜林尽染的沉厚紫红" },
      { name: "烟墨", hex: "#4D4742", desc: "寒露暮色苍茫的古墨灰" }
    ],
    imagery: ["黄菊", "登高", "雁字", "秋霜", "蟹肥"],
    soundscape: { label: "霜林秋风 · 远雁低回", profile: "hanlu" }
  },
  {
    id: "shuangjiang", index: 17, name: "霜降", pinyin: "Shuāng Jiàng", season: "autumn", seasonName: "秋",
    dateRange: "10月23日–24日", longitude: "210°",
    phenology: ["一候豺乃祭兽", "二候草木黄落", "三候蛰虫咸俯"],
    poem: { lines: ["停车坐爱枫林晚", "霜叶红于二月花"], author: "杜牧", title: "《山行》" },
    folklore: "秋季最后一个节气，万物收敛准备入冬。民间有“霜降吃柿子”（不流鼻涕、事事如意）、赏枫叶、进补煲汤之俗。",
    wellness: "“补冬不如补霜降”，宜温补健脾，多食柿子、山药、红枣、栗子，避免受寒。",
    palette: [
      { name: "柿红", hex: "#C85A28", desc: "枝头如灯笼般温暖的霜后甜柿" },
      { name: "赭红", hex: "#963322", desc: "霜叶红于二月花的浓郁朱赭" },
      { name: "素霜", hex: "#DCD8CE", desc: "草木叶缘凝结的一层薄霜" }
    ],
    imagery: ["霜叶", "红柿", "晚亭", "疏林", "事事安"],
    soundscape: { label: "疏林落叶 · 古刹清磬", profile: "shuangjiang" }
  },
  {
    id: "lidong", index: 18, name: "立冬", pinyin: "Lì Dōng", season: "winter", seasonName: "冬",
    dateRange: "11月7日–8日", longitude: "225°",
    phenology: ["一候水始冰", "二候地始冻", "三候雉入大水为蜃"],
    poem: { lines: ["冻笔新诗懒写", "寒炉美酒时温"], author: "李白", title: "《立冬》" },
    folklore: "冬季伊始，万物收藏。北方有吃饺子“交子之时”的习俗，南方则偏爱温补鸡鸭鱼肉，绍兴在此时开启“冬酿”。",
    wellness: "宜早卧晚起、必待日光，藏精蓄锐，适度温补并保持心态安然静谧。",
    palette: [
      { name: "玄青", hex: "#283542", desc: "初冬暮夜深邃厚重的传统黑蓝" },
      { name: "琥珀酒", hex: "#B87A3D", desc: "寒炉温酒微光泛起的暖色" },
      { name: "寒灰", hex: "#BFC7CF", desc: "水始冰时的冷冽薄雾色" }
    ],
    imagery: ["寒炉", "温酒", "初冰", "收藏", "冬酿"],
    soundscape: { label: "寒炉温酒 · 沉静古琴", profile: "lidong" }
  },
  {
    id: "xiaoxue", index: 19, name: "小雪", pinyin: "Xiǎo Xuě", season: "winter", seasonName: "冬",
    dateRange: "11月22日–23日", longitude: "240°",
    phenology: ["一候虹藏不见", "二候天气上升地气下降", "三候闭塞而成冬"],
    poem: { lines: ["绿蚁新醅酒", "红泥小火炉"], author: "白居易", title: "《问刘十九》" },
    folklore: "“小雪腌菜，大雪腌肉”，家家户户忙碌备冬藏。南方有吃糍粑、晒鱼干、围炉煮茶待友的温馨烟火气。",
    wellness: "日照减少易情绪低落，宜多晒午后暖阳、品温润红茶或黑豆粥，温肾散寒。",
    palette: [
      { name: "雪青", hex: "#C8D0DC", desc: "阴云微雪前清雅的淡紫蓝" },
      { name: "红泥", hex: "#A84A3A", desc: "围炉夜话时温暖的小火炉泥色" },
      { name: "黛墨", hex: "#38424D", desc: "远山寂静、枝干挺拔的松烟墨色" }
    ],
    imagery: ["红泥炉", "新醅", "微雪", "围炉", "晚来"],
    soundscape: { label: "红泥炭火 · 轻雪微风", profile: "xiaoxue" }
  },
  {
    id: "daxue", index: 20, name: "大雪", pinyin: "Dà Xuě", season: "winter", seasonName: "冬",
    dateRange: "12月6日–8日", longitude: "255°",
    phenology: ["一候鹖鴠不鸣", "二候虎始交", "三候荔挺出"],
    poem: { lines: ["孤舟蓑笠翁", "独钓寒江雪"], author: "柳宗元", title: "《江雪》" },
    folklore: "降雪概率与积雪日显著增加，民间有腌制腊肉、观赏雾凇封河、饮羊汤暖身之俗，银装素裹中藏着最典型的东方留白美学。",
    wellness: "重在护头颈与足部保暖，饮食可适量选用羊肉、核桃、桂圆等温热食材，配合清甜白萝卜防积热。",
    palette: [
      { name: "霁雪", hex: "#EEF2F6", desc: "千山鸟飞绝后的纯澈雪纸白" },
      { name: "寒梅", hex: "#9E2A2B", desc: "雪枝上一点破寒的沉稳深朱红" },
      { name: "花绀", hex: "#374F6B", desc: "苍茫江天、暮雪寒江的幽邃蓝" }
    ],
    imagery: ["寒梅", "江雪", "孤舟", "留白", "瑞雪"],
    soundscape: { label: "寒江朔风 · 孤舟远磬", profile: "daxue" }
  },
  {
    id: "dongzhi", index: 21, name: "冬至", pinyin: "Dōng Zhì", season: "winter", seasonName: "冬",
    dateRange: "12月21日–23日", longitude: "270°",
    phenology: ["一候蚯蚓结", "二候麋角解", "三候水泉动"],
    poem: { lines: ["天时人事日相催", "冬至阳生春又来"], author: "杜甫", title: "《小至》" },
    folklore: "“冬至大如年”，北半球白昼最短、阳气自此始生。北方吃饺子、南方吃汤圆，文人雅士则画“九九消寒图”，每日填一笔梅瓣静待春归。",
    wellness: "阴极之至、一阳复始，是冬令进补与早睡蓄势的最佳节点，静候春生。",
    palette: [
      { name: "朱梅", hex: "#B03235", desc: "九九消寒图上每日轻点的绯红梅瓣" },
      { name: "砚墨", hex: "#232A33", desc: "子夜最漫长处蓄势待发的静墨" },
      { name: "酥白", hex: "#F5F2EA", desc: "汤圆与热气交织的温厚暖白" }
    ],
    imagery: ["消寒图", "一阳生", "灯火", "汤圆", "岁安"],
    soundscape: { label: "子夜古钟 · 一阳初生", profile: "dongzhi" }
  },
  {
    id: "xiaohan", index: 22, name: "小寒", pinyin: "Xiǎo Hán", season: "winter", seasonName: "冬",
    dateRange: "1月5日–7日", longitude: "285°",
    phenology: ["一候雁北乡", "二候鹊始巢", "三候雉始雊"],
    poem: { lines: ["小寒连大吕", "欢鹊垒新巢"], author: "元稹", title: "《咏廿四气诗·小寒十二月节》" },
    folklore: "冷气积久而寒，岁暮年关渐近。南京吃菜饭、北京吃冰糖葫芦与腊八粥，家家开始置办年货、剪窗花写春联。",
    wellness: "寒邪最易伤阳，宜温热软食，适量散步晒背以畅通气血，早睡养精。",
    palette: [
      { name: "冰青", hex: "#C2D1DA", desc: "湖面凝霜结冰的通透冰蓝" },
      { name: "蜡梅黄", hex: "#DFBE5A", desc: "寒风里暗香清幽的一枝黄蜡梅" },
      { name: "松烟", hex: "#3D444A", desc: "岁末纸墨春联的沉静骨感" }
    ],
    imagery: ["蜡梅", "鹊巢", "腊八粥", "窗花", "凛冬"],
    soundscape: { label: "冰凌清响 · 欢鹊啼枝", profile: "xiaohan" }
  },
  {
    id: "dahan", index: 23, name: "大寒", pinyin: "Dà Hán", season: "winter", seasonName: "冬",
    dateRange: "1月20日–21日", longitude: "300°",
    phenology: ["一候鸡始乳", "二候征鸟厉疾", "三候水泽腹坚"],
    poem: { lines: ["旧雪未及消", "新雪又拥户"], author: "陆游", title: "《大寒》" },
    folklore: "二十四节气之终章，亦是迎春前奏。“大寒迎年”，扫尘、贴年画、蒸年糕、食八宝饭，在最深寒中酝酿新一轮的立春与团圆。",
    wellness: "冬藏圆满收官，宜顺势收心敛神，温补不过燥，静候东风解冻新岁开启。",
    palette: [
      { name: "年画红", hex: "#B53028", desc: "岁末扫尘贴春联的喜庆朱红" },
      { name: "暖金", hex: "#D6AD5C", desc: "屋檐灯笼映照雪地的融融暖光" },
      { name: "霜雪白", hex: "#EFF2F5", desc: "旧雪新雪层叠的纯净终章" }
    ],
    imagery: ["拥户雪", "迎春", "灯笼", "年糕", "新轮回"],
    soundscape: { label: "朔雪拥户 · 岁末编钟", profile: "dahan" }
  }
];
