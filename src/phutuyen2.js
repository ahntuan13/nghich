// The side stories of Hóa Thần and Anh Biến, run by phutuyen.js. One long chain with the two before it: what was done in
// "Đan phương cổ" and "Hóa Phàm" comes back, and the choices made there change who is met and what is said.
// This game's own story and words, in the mood of xianxia novels (cause and effect; truth and illusion). Claude's, not yet confirmed by Ahn.
// A save holds its place by step number: add new steps only at the end of a story.
'use strict';

Object.assign(PP_NPC, {
  nguyet: { n: 'Tề Nguyệt', who: 'maiden' }, dong: { n: 'Tiểu đồng nhà Khô Mộc', who: 'disciple' }, mac: { n: 'Mạc Cửu', who: 'pho_ta' },
  momong: { n: 'Thủ Mộ lão nhân', who: 'monk' }, tantu: { n: 'Tán tu mất mộng', who: 'scholar' }, thach: { n: 'Trần Thạch', who: 'disciple' },
  mongchu: { n: 'Mộng Chủ', who: 'c2_hoa' },
});
ppFoe('pp_mac', 'pho_ta', 'Mạc Cửu'); ppFoe('pp_mongmac', 'pho_ta', 'Mộng Chủ Mạc Cửu'); ppFoe('pp_mong', 'c2_hoa', 'Mộng Chủ');

const PP_NGUYET = [620, 960], PP_HANMON = [760, 1210], PP_SUOI = [1880, 620], PP_BIA = [820, 975], PP_CTQ = [1200, 1230], PP_THACH = [1150, 690], PP_NGO = [600, 740];

PP_ARCS.push(
  { id: 'nq', r: 5, need: ['dan', 'pham'], n: 'Nhân quả', intro: 'Một cô gái tìm tới hỏi về người ngươi từng giết. Nợ cũ không tự mất đi.', steps: [
    { k: 'talk', at: 'thanh', npc: 'nguyet', spot: PP_NGUYET, goal: 'Có người đang tìm ngươi ở Thành Lương Quốc', btn: 'Được, ta đi', lines: [
      ['n', 'Đạo hữu dừng bước. Ngươi còn nhớ một người tên Tề Vân không?'],
      ['ta', 'Nhớ. Cô là gì của hắn?'],
      ['n', 'Em gái. Ta hỏi khắp Lương Quốc, ai cũng bảo người cuối cùng đi cùng ca ta là ngươi.'],
      ['n', 'Ta đánh không lại ngươi, ta biết. Nhưng trước khi chết, ta muốn biết ca ta chết vì cái gì.'],
      ['ta', 'Hắn muốn giết ta trước.'],
      ['n', 'Ca ta không phải người như thế. Vào lại động phủ tìm di vật của huynh ấy đi, nếu ngươi không chột dạ.']] },
    { k: 'gather', g: 'hoadong2', n: 3, thing: 'Di vật', goal: 'Tìm di vật của Tề Vân ở Động Hỏa Thú tầng 2', clues: [
      'Sổ ghi nợ, nét chữ Tề Vân: "Trả Mạc Cửu ba trăm linh thạch. Thuốc cho Nguyệt nhi, lần thứ bảy."',
      'Một lọ thuốc cạn. Đáy lọ còn mùi hăng của nọc Độc vân phong.',
      'Thư viết dở: "Mạc tiên sinh bảo động phủ kia chỉ cứu được một người. Ca đã hứa với muội..."'] },
    { k: 'talk', g: 'hoadong2', npc: 'nguyet', spot: 'first', goal: 'Đưa di vật cho Tề Nguyệt ở Động Hỏa Thú tầng 2', lines: [
      ['n', 'Nét chữ này là của ca ta. Bảy lần mua thuốc... huynh ấy chưa hề nói.'],
      ['n', 'Kinh mạch ta cũng đang khô từng ngày. Huynh ấy đi tìm đan phương là vì ta.'],
      ['n', 'Nói đi. Hôm đó trong này đã xảy ra chuyện gì?']],
      key: 'ke', choose: [['Kể thật từng lời', 'that'], ['Bảo hắn chết vì cấm chế', 'giau']], after: {
        that: [['n', '... Huynh ấy ra tay trước thật.'], ['n', 'Đa tạ đã không dối ta. Nhưng ta chưa tha cho ngươi.'], ['n', 'Ta muốn biết ai đã dạy ca ta câu "chỉ cứu được một người".']],
        giau: [['n', 'Cấm chế... ra vậy.'], ['n', 'Ngươi nói dối không khéo đâu. Thôi, chuyện đó để sau.'], ['n', 'Ta muốn biết Mạc Cửu là ai.']] } },
    { k: 'talk', at: 'thanh', npc: { cuu: 'kho', giu: 'dong' }, on: ['dan', 'flag'], spot: PP_KHO, goal: 'Hỏi về Mạc Cửu ở chỗ Khô Mộc lão nhân (Thành Lương Quốc)', btn: 'Ta đi lấy nọc', by: {
      cuu: [['n', 'Mạc Cửu? ... Lâu lắm rồi mới có người nhắc cái tên đó trước mặt lão.'], ['n', 'Hắn là đồ đệ của ta. Đưa lọ thuốc đây... Phải rồi. Khô Diệp Độc.'],
        ['n', 'Năm xưa kinh mạch ta khô đi, ta cứ ngỡ là mệnh. Hóa ra là chén trà đồ đệ dâng mỗi tối.'], ['n', 'Hắn muốn đan phương. Tự lấy không được thì nuôi người khác đi lấy. Tề Vân, rồi cả ngươi.'],
        ['ta', 'Độc này giải được không?'], ['n', 'Được. Lấy nọc Độc vân phong ở Sở Quốc, dĩ độc trị độc. Ngươi cứu ta một lần, lần này ta chép phương cho con bé.']],
      giu: [['n', 'Tiền bối tìm sư tổ ạ? Người đi rồi, từ mùa trước. Kinh mạch khô hết.'], ['n', 'Người dặn: ai từng hái thuốc cho người mà quay lại thì đưa phong thư này.'],
        ['n', 'Thư viết: "Đồ đệ ta là Mạc Cửu. Ta khô mạch không tại mệnh, mà tại chén trà nó dâng. Khi ta hiểu ra thì đã muộn."'],
        ['n', 'Thư viết: "Độc ấy là Khô Diệp, lấy nọc Độc vân phong ở Sở Quốc mà giải. Ta không trách ngươi giữ đan. Chỉ mong ngươi đừng thành người như nó."']] } },
    { k: 'loot', g: 'soquoc', mob: 'sq_phong', n: 6, chance: .6, thing: 'Nọc phong', goal: 'Lấy nọc Độc vân phong ở Sở Quốc' },
    { k: 'talk', g: 'tuyetvuc', npc: 'nguyet', spot: PP_HANMON, goal: 'Gặp Tề Nguyệt ở Băng Nguyên', btn: 'Đi thôi', on: ['nq', 'ke'], by: {
      that: [['n', 'Có nọc rồi à. Phải giải độc ở chỗ lạnh nhất mà nước còn chảy: suối Hàn Tâm phía đông.'], ['n', 'Chân ta đã bắt đầu cứng lại, đi một mình không tới được.'], ['n', 'Ngươi đã không dối ta. Lần này ta tin ngươi dẫn đường.']],
      giau: [['n', 'Có nọc rồi à. Phải giải độc ở chỗ lạnh nhất mà nước còn chảy: suối Hàn Tâm phía đông.'], ['n', 'Chân ta đã bắt đầu cứng lại, đi một mình không tới được.'], ['n', 'Dẫn ta đi. Còn chuyện ngươi giấu, khỏi bệnh rồi ta sẽ hỏi lại.']] } },
    { k: 'escort', g: 'tuyetvuc', npc: 'nguyet', from: PP_HANMON, to: PP_SUOI, mark: 'ppSpring', goal: 'Hộ tống Tề Nguyệt tới suối Hàn Tâm', idle: 'Đi thôi, đừng xa ta quá.' },
    { k: 'guard', g: 'tuyetvuc', npc: 'nguyet', spot: PP_SUOI, mark: 'ppSpring', secs: 50, goal: 'Hộ pháp cho Tề Nguyệt giải độc' },
    { k: 'talk', g: 'tuyetvuc', npc: 'mac', spot: PP_SUOI, mark: 'ppSpring', goal: 'Có kẻ tới bên suối Hàn Tâm', btn: 'Vậy thì trả quả đi', engage: 1, lines: [
      ['n', 'Cảm động thật. Anh thì chết vì em, kẻ giết anh lại đứng canh cho em.'],
      ['ta', 'Ngươi là Mạc Cửu.'],
      ['n', 'Ta chỉ nói với hắn đúng một câu: động phủ ấy cứu được một người. Dao hắn tự rút, người thì tay ngươi giết.'],
      ['n', 'Nhân ta gieo, quả các ngươi hái. Đan phương trong đầu con bé, ta phải lấy nốt.']] },
    { k: 'duel', g: 'tuyetvuc', spot: PP_SUOI, mark: 'ppSpring', foe: 'pp_mac', tier: 0, goal: 'Đánh bại Mạc Cửu' },
    { k: 'talk', g: 'tuyetvuc', npc: 'mac', spot: PP_SUOI, mark: 'ppSpring', goal: 'Quyết định số phận Mạc Cửu', lines: [
      ['n', 'Khụ... Ngươi thắng. Giết ta đi, hay sợ nợ thêm một món?'],
      ['n', 'Cả đời ta chỉ sợ khô mạch, thọ nguyên cạn mà chưa thấy đạo. Ngươi thì khác gì ta?']],
      key: 'mac', choose: [['Trảm thảo trừ căn', 'giet'], ['Phế tu vi, để hắn sống', 'tha']], after: {
        giet: [['n', 'Tốt... Gọn hơn lão già nhà ta. Rồi ngươi sẽ nhớ câu này: giết được người, không giết được nhân.']],
        tha: [['n', 'Phế ta rồi để ta sống? Ha ha... Ngươi tàn nhẫn hơn ta tưởng.'], ['n', 'Ta sẽ sống. Sống để nhớ mặt ngươi.']] } },
    { k: 'sit', g: 'soquoc', spot: PP_BIA, secs: 60, act: 'Ngồi bên bia cổ mà ngẫm', goal: 'Ngồi bên bia cổ Sở Quốc, ngẫm hai chữ Nhân Quả' },
    { k: 'talk', g: 'cothan', npc: 'mo', spot: PP_MO, goal: 'Gặp Thủ Mộ lão nhân ở Vẫn Thần Cốc', btn: 'Vãn bối ghi nhớ', lines: [
      ['n', 'Sát khí chưa dày mà mắt đã nặng. Ngươi vừa gánh thêm thứ gì?'],
      ['ta', 'Vãn bối giết một người, vì thế một người khác suýt chết. Cứu được rồi vẫn thấy mình mắc nợ.'],
      ['n', 'Nợ ấy không trả xong được. Biết vậy mà vẫn đi tiếp, đó là chạm tới nhân quả.'],
      ['n', 'Còn chuyện này. Gần đây tu sĩ Xích Tước Quốc nhiều người ngủ mà không tỉnh. Có kẻ gom ý cảnh trong mộng, ngươi liệu giữ mình.']] },
    { k: 'talk', at: 'thanh', npc: 'nguyet', spot: PP_NGUYET, goal: 'Về Thành Lương Quốc thăm Tề Nguyệt', btn: 'Bảo trọng', on: ['nq', 'ke'], by: {
      that: [['n', 'Kinh mạch ta ấm lại rồi.'], ['n', 'Ta từng nghĩ giết được ngươi là hết chuyện. Giờ thì không muốn nữa.'], ['n', 'Mộ ca ta ở ngoài thành. Khi nào đi ngang, thắp giúp huynh ấy một nén.']],
      giau: [['n', 'Kinh mạch ta ấm lại rồi.'], ['n', 'Trong động ta còn nhặt được ngọc giản ghi tiếng ca ta. Ta biết huynh ấy ra tay trước.'], ['n', 'Ngươi giấu vì thương ta, ta hiểu. Đừng làm thế nữa. Người tu đạo chịu được sự thật.']] } },
  ] },
  { id: 'mong', r: 6, need: ['nq'], n: 'Mộng trung đạo', intro: 'Tu sĩ ngủ không tỉnh, một giấc mộng nơi chẳng ai phải chết. Tỉnh, hay ở lại?', steps: [
    { k: 'talk', at: 'thanh', npc: 'nguyet', spot: PP_NGUYET, goal: 'Tề Nguyệt có tin gấp ở Thành Lương Quốc', btn: 'Đi ngay', lines: [
      ['n', 'Ngươi đây rồi. Thủ Mộ lão nhân ngủ ba ngày nay không tỉnh, gọi thế nào cũng chỉ mỉm cười.'],
      ['ta', 'Tu vi như lão mà cũng trúng chiêu?'],
      ['n', 'Xích Tước Quốc đã mấy chục người như thế. Người ta bảo họ mơ giấc đẹp quá nên không chịu về.']] },
    { k: 'talk', g: 'cothan', npc: 'momong', pose: 'sit', spot: PP_MO, goal: 'Xem Thủ Mộ lão nhân ở Vẫn Thần Cốc', btn: 'Tới Xích Tước Quốc', lines: [
      ['n', '... A Tố... về rồi đấy à... cơm còn nóng...'],
      ['ta', 'Tiền bối! Tỉnh lại.'],
      ['n', '... đừng gọi... hương... Xích Tước... chưa cháy hết...'],
      ['ta', 'Áo lão ám mùi nhang lạ. Manh mối nằm ở Xích Tước Quốc.']] },
    { k: 'talk', g: 'chutuocquoc', npc: 'tantu', spot: PP_CTQ, goal: 'Hỏi người từng tỉnh mộng ở Xích Tước Quốc', btn: 'Ta đi gom', lines: [
      ['n', 'Hỏi người ngủ à? Ta từng là một trong số đó. Tỉnh được vì mộng của ta chẳng có gì hay.'],
      ['n', 'Mộng Chủ đốt Mộng Hương ở chỗ người ta hay thiền. Ngửi vào là thấy đúng điều mình tiếc nhất.'],
      ['n', 'Muốn vào mộng mà còn đường về: tàn hương làm dẫn, mật Xích diễm xà giữ thần thức.']] },
    { k: 'gather', g: 'chutuocquoc', n: 3, thing: 'Tàn hương', goal: 'Gom tàn Mộng Hương ở Xích Tước Quốc', clues: [
      'Tàn hương còn ấm. Dưới lớp tro có một chiếc nhẫn cỏ của người phàm.',
      'Cạnh chân hương có dòng chữ khắc vội: "Ở đây con ta còn sống."',
      'Tro hương xếp thành một chữ: LƯU. Ở lại.'] },
    { k: 'loot', g: 'chutuocquoc', mob: 'ck_xa', n: 5, chance: .6, thing: 'Xà đảm', goal: 'Lấy mật Xích diễm xà để giữ thần thức' },
    { k: 'sit', at: 'thon', spot: PP_BA, secs: 45, act: 'Đốt Mộng Hương', goal: 'Tới nhà bà cụ Trần, đốt hương mà vào mộng' },
    { k: 'talk', at: 'thon', npc: 'ba', spot: PP_BA, dream: 1, goal: 'Trong mộng: nhà bà cụ sáng đèn', btn: 'Cháu vào nhà', on: ['pham', 'flag'], by: {
      that: [['n', 'Cháu về rồi đấy à! Lần trước cháu bảo thằng Thạch mất, bà khóc cả đêm. Cháu xem, nó đây này.'], ['ta', 'Bà... vẫn khỏe?'], ['n', 'Khỏe. Ở đây có ai ốm bao giờ đâu.']],
      doi: [['n', 'Cháu về rồi đấy à! Cháu bảo nó còn sống, đúng thật. Nó về từ đầu thu.'], ['ta', 'Bà... vẫn khỏe?'], ['n', 'Khỏe. Ở đây có ai ốm bao giờ đâu.']] } },
    { k: 'talk', at: 'thon', npc: 'thach', spot: PP_THACH, dream: 1, goal: 'Trong mộng: nói chuyện với Trần Thạch', btn: 'Để ta nhìn quanh', lines: [
      ['n', 'Ta là Thạch. Mẹ kể ngươi nhặt củi cho bà cả mùa đông.'],
      ['n', 'Ở lại đi. Không phải đột phá, không phải giết ai, không ai chết. Ngươi chẳng mong thế sao?'],
      ['n', 'Đằng kia có một người họ Tề đang đợi ngươi uống trà. Hắn bảo chưa từng giận ngươi.'],
      ['ta', '...']] },
    { k: 'gather', at: 'thon', spot: PP_BA, dream: 1, n: 3, thing: 'Chỗ lạ', goal: 'Trong mộng: tìm những chỗ không đúng', clues: [
      'Tờ lịch trên vách dừng ở năm thứ ba. Đúng năm Thạch nằm lại ải Bắc.',
      'Đống củi cháy suốt đêm mà không vơi một thanh.',
      'Lá thư "của Thạch" viết bằng chính nét chữ của ngươi.'] },
    { k: 'talk', at: 'thon', npc: 'ba', spot: PP_BA, dream: 1, goal: 'Trong mộng: nói với bà cụ', lines: [
      ['n', 'Sao cháu nhìn bà lạ thế?'],
      ['ta', 'Bà ơi, ở đây không phải thật.'],
      ['n', '... Bà biết. Bà đi rồi mà. Nhưng cháu ở lại thì bà được thấy nó thêm ít lâu.']],
      key: 'di', choose: [['Lạy bà rồi từ biệt', 'lay'], ['Kể bà nghe chuyện ngoài kia', 'ke']], after: {
        lay: [['n', 'Ừ. Đi đi cháu. Người sống thì phải đi.']],
        ke: [['n', 'Thế à... Vẫn còn ông lính nhớ chỗ nó nằm à. Vậy là nó không bơ vơ. Bà yên lòng rồi, cháu đi đi.']] } },
    { k: 'talk', g: 'chutuocquoc', npc: { giet: 'mongchu', tha: 'mac' }, on: ['nq', 'mac'], spot: PP_CTQ, goal: 'Tỉnh mộng rồi: tìm Mộng Chủ ở Xích Tước Quốc', btn: 'Trả lại đời thật cho họ', engage: 1, by: {
      giet: [['n', 'Ngươi giết một kẻ tên Mạc Cửu. Nỗi sợ chết của hắn không tan, tụ lại ở đây. Là ta.'], ['n', 'Giết được người, không giết được nhân. Hắn đã nói rồi mà.'], ['n', 'Ta cho người ta một đời không phải chết. Ngươi lấy gì mà phá?']],
      tha: [['n', 'Còn nhận ra ta không? Ngươi phế tu vi ta, ta còn lại mỗi giấc ngủ.'], ['n', 'Trong mộng ta không khô mạch, không chết. Ta cho họ đúng thứ ta muốn có. Sao gọi là hại người?'], ['n', 'Lần này giết ta cho gọn đi, nếu làm được.']] } },
    { k: 'duel', g: 'chutuocquoc', spot: PP_CTQ, foe: { giet: 'pp_mong', tha: 'pp_mongmac' }, on: ['nq', 'mac'], tier: 0, goal: 'Đánh bại Mộng Chủ' },
    { k: 'guard', g: 'cothan', npc: 'momong', spot: PP_MO, secs: 50, goal: 'Hộ pháp cho Thủ Mộ lão nhân tỉnh lại' },
    { k: 'talk', g: 'cothan', npc: 'momong', spot: PP_MO, goal: 'Nghe Thủ Mộ lão nhân kể', btn: 'Vãn bối hiểu', on: ['mong', 'di'], by: {
      lay: [['n', '... Ta mơ thấy vợ ta. Ba trăm năm rồi.'], ['n', 'Ta ngồi giữ mộ, miệng khuyên người buông, mà chính mình nào buông được.'], ['n', 'Ngươi lạy một người trong mộng rồi quay đi. Chân giả ngươi phân được, mà không khinh cái giả.']],
      ke: [['n', '... Ta mơ thấy vợ ta. Ba trăm năm rồi.'], ['n', 'Ta ngồi giữ mộ, miệng khuyên người buông, mà chính mình nào buông được.'], ['n', 'Ngươi kể chuyện thật cho một người trong mộng. Biết là giả mà vẫn đối thật, cái đó mới khó.']] } },
    { k: 'sit', at: 'thon', spot: PP_NGO, secs: 60, act: 'Ngồi xuống mà ngẫm', goal: 'Ngồi ở bãi trống đầu thôn, ngẫm Chân và Giả' },
    { k: 'talk', at: 'thanh', npc: 'nguyet', spot: PP_NGUYET, goal: 'Về Thành Lương Quốc gặp Tề Nguyệt', btn: 'Cáo từ', lines: [
      ['n', 'Lão tỉnh rồi, mấy chục người ở Xích Tước cũng tỉnh. Có người còn trách ta gọi họ dậy.'],
      ['ta', 'Trách cũng được. Còn trách là còn sống.'],
      ['n', 'Lão nhân nhắn: đường lên Vấn Đỉnh chưa mở, đừng vội. Cái ngươi ngộ được còn phải đem ra mà sống.']] },
  ] });
