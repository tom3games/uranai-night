// 人間じゃない客（人間に化けている）。clues は6か所すべて。rv は正体を言い当てられた時の客の一言
(function () {
  var A = D.ALIEN
  A.id = 'alien'; A.kind = 'alien'; A.rv = ['……！　擬態が、見えるんですか', '...! You can see through my disguise?', '……! 변장이 보이시나요?']
  A.clues.foot = ['shoe', '靴が、左右で形が違う', 'The two shoes have different shapes.', '신발이 좌우 모양이 다르다.']
  var K = function (id, line, rv, c) { return { id: id, kind: id, line: line, rv: rv, clues: c } }
  D.KINDS = [A,
    K('kappa', ['あなた、川の近くにお住まいですね', 'You live near a river.', '당신, 강 근처에 사시네요.'], ['……ぎくっ。皿、見えました？', '...gulp. Did my dish show?', '……뜨끔. 접시 보였어요?'], {
      face: ['dish', '頭のてっぺんが、妙にしっとり', 'The crown of the head is oddly damp.', '정수리가 이상하게 촉촉하다.'],
      hand: ['hand', '指の間に、薄い膜', 'A thin web between the fingers.', '손가락 사이에 얇은 막이 있다.'],
      neck: ['shell', '背中が、甲羅のように膨らんでいる', 'The back bulges like a shell.', '등이 등딱지처럼 불룩하다.'],
      foot: ['water', '足元に、小さな水たまり', 'A small puddle at the feet.', '발밑에 작은 물웅덩이가 있다.'],
      bag: ['cucumber', '鞄に、きゅうりが一本', 'One cucumber in the bag.', '가방에 오이가 하나 있다.'],
      phone: ['phone', '待ち受けが、川の写真', 'The wallpaper is a photo of a river.', '배경화면이 강 사진이다.'] }),
    K('tanuki', ['あなた、山から降りてきましたね', 'You came down from the mountain.', '당신, 산에서 내려왔네요.'], ['……ポン！　耳、出てました？', '...pon! Are my ears showing?', '……뽕! 귀 나왔어요?'], {
      face: ['ear', '耳が、少し丸くて毛深い', 'Ears a little round and furry.', '귀가 조금 둥글고 털이 많다.'],
      hand: ['paw', '指の腹に、肉球のような跡', 'Pad-like marks on the fingertips.', '손가락 끝에 발바닥 같은 자국이 있다.'],
      neck: ['tail', '腰の後ろに、尻尾の影', 'The shadow of a tail behind the waist.', '허리 뒤에 꼬리 그림자가 있다.'],
      foot: ['shoe', '足音が、ぽんぽこと軽い', 'Footsteps that go pon-poko, light.', '발소리가 통통 가볍다.'],
      bag: ['leaf', '鞄に、葉っぱのお札が一枚', 'A leaf banknote in the bag.', '가방에 나뭇잎 지폐가 한 장 있다.'],
      phone: ['phone', '待ち受けが、お腹の写真', 'The wallpaper is a photo of a round belly.', '배경화면이 둥근 배 사진이다.'] }),
    K('kitsune', ['あなた、神社の近くから来ましたね', 'You came from near a shrine.', '당신, 신사 근처에서 왔네요.'], ['……コン。バレましたか', '...kon. Found out?', '……콘. 들켰나요?'], {
      face: ['eye', '目が、すっと吊り上がっている', 'The eyes slant sharply upward.', '눈꼬리가 쭉 올라가 있다.'],
      hand: ['hair', '指先に、金色の毛が一本', 'One golden hair on the fingertip.', '손끝에 금빛 털이 한 가닥 있다.'],
      neck: ['tail', '首筋に、ふさふさの毛', 'Fluffy fur at the nape.', '목덜미에 복슬복슬한 털이 있다.'],
      foot: ['shoe', '足元の影が、狐の形に見える', 'The shadow at the feet looks like a fox.', '발밑 그림자가 여우처럼 보인다.'],
      bag: ['tofu', '鞄から、油揚げの匂い', 'The bag smells of fried tofu.', '가방에서 유부 냄새가 난다.'],
      phone: ['phone', '待ち受けが、赤い鳥居', 'The wallpaper is a red torii gate.', '배경화면이 붉은 도리이다.'] }),
    K('ghost', ['あなた、この世に未練がありますね', 'You have unfinished business in this world.', '당신, 이승에 미련이 있네요.'], ['……見えるんですか、私が', '...you can see me?', '……제가 보이세요?'], {
      face: ['eye', '顔色が、青白いというより透けている', 'The face is not pale so much as see-through.', '안색이 창백하다기보다 비친다.'],
      hand: ['hand', '手が、冷たいのを通り越している', 'The hands are past merely cold.', '손이 차가운 정도를 넘어섰다.'],
      neck: ['neckx', '首に、触れても気配がない', 'No presence at the neck.', '목에 기척이 없다.'],
      foot: ['faint', '足元が、うっすら薄い', 'The feet are faintly thin.', '발밑이 희미하게 옅다.'],
      bag: ['incense', '鞄に、お線香の匂い', 'The bag smells of incense.', '가방에서 향 냄새가 난다.'],
      phone: ['phone', 'スマホの電波が、一本も立たない', 'Not a single bar of signal.', '폰 신호가 한 칸도 안 뜬다.'] }),
    K('yuki', ['あなた、寒い山の生まれですね', 'You were born in the cold mountains.', '당신, 추운 산에서 태어났네요.'], ['……あら。溶けちゃいそう', '...oh. I might melt.', '……어머. 녹아 버릴 것 같아요.'], {
      face: ['breath', '息が、白く凍っている', 'The breath freezes white.', '숨결이 하얗게 얼어 있다.'],
      hand: ['ice', '渡したおしぼりが、凍った', 'The hot towel handed over has frozen.', '건넨 물수건이 얼어 버렸다.'],
      neck: ['frost', '首筋に、霜がついている', 'Frost at the nape.', '목덜미에 서리가 붙어 있다.'],
      foot: ['ice', '足元に、薄い氷が張っている', 'A thin ice under the feet.', '발밑에 얇은 얼음이 얼어 있다.'],
      bag: ['frost', '鞄から、冷気が漏れている', 'Cold air leaks from the bag.', '가방에서 냉기가 새어 나온다.'],
      phone: ['phone', 'スマホの画面が、結露している', 'Condensation on the phone screen.', '폰 화면에 물방울이 맺혀 있다.'] }),
    K('rokuro', ['あなた、夜になると首が伸びますね', 'Your neck grows long at night.', '당신, 밤이 되면 목이 늘어나네요.'], ['……あっ、首、伸びてました？', '...oh, was my neck stretching?', '……앗, 목 늘어났어요?'], {
      face: ['eye', '首の長さが、どうも合わない', 'The neck length does not quite fit.', '목 길이가 영 맞지 않는다.'],
      hand: ['hand', '襟元の布が、やけに余っている', 'Excess fabric bunches at the collar.', '옷깃 천이 유난히 남는다.'],
      neck: ['neckx', '首のあたりに、折りたたんだような襟', 'A collar that looks folded up many times.', '목 둘레에 접어 놓은 듯한 깃이 있다.'],
      foot: ['shoe', '足元の影だけ、背が高い', 'Only the shadow at the feet is tall.', '발밑 그림자만 키가 크다.'],
      bag: ['scarf', '鞄に、長いマフラーが三本', 'Three long scarves in the bag.', '가방에 긴 목도리가 세 개 있다.'],
      phone: ['phone', '待ち受けが、自分の後頭部', 'The wallpaper is the back of their own head.', '배경화면이 자기 뒤통수다.'] }),
    K('robot', ['あなた、電池で動いていますね', 'You run on batteries.', '당신, 배터리로 움직이네요.'], ['……ピ。バッテリー残量、見抜かれました', '...beep. You read my battery level.', '……삑. 배터리 잔량을 들켰네요.'], {
      face: ['eye', 'まばたきが、規則正しすぎる', 'Blinks at perfectly regular intervals.', '눈 깜빡임이 너무 규칙적이다.'],
      hand: ['screw', '指の付け根に、小さなネジ', 'A tiny screw at the base of a finger.', '손가락 마디에 작은 나사가 있다.'],
      neck: ['port', '首の後ろに、充電口', 'A charging port at the back of the neck.', '목 뒤에 충전구가 있다.'],
      foot: ['shoe', '足音が、毎回おなじ間隔', 'Footsteps at exactly the same interval.', '발소리 간격이 매번 똑같다.'],
      bag: ['cable', '鞄に、太い充電ケーブル', 'A thick charging cable in the bag.', '가방에 굵은 충전 케이블이 있다.'],
      phone: ['phone', '待ち受けが、設計図', 'The wallpaper is a blueprint.', '배경화면이 설계도다.'] }),
    K('shini', ['あなた、たくさんの名前を知っていますね', 'You know many, many names.', '당신, 많은 이름을 알고 있네요.'], ['……手帳、見えちゃいましたか', '...did you see my notebook?', '……수첩, 보였나요?'], {
      face: ['eye', '目の下が、暗い穴のよう', 'The area under the eyes is like dark pits.', '눈 밑이 어두운 구멍 같다.'],
      hand: ['book', '手帳に、今夜の客の名前が並ぶ', 'A notebook lists the names of tonight\'s customers.', '수첩에 오늘 밤 손님 이름이 적혀 있다.'],
      neck: ['scythe', '首に、小さな鎌の飾り', 'A tiny scythe charm at the neck.', '목에 작은 낫 장식이 있다.'],
      foot: ['faint', '足元から、冷たい風', 'A cold draft from the feet.', '발밑에서 찬 바람이 분다.'],
      bag: ['hourglass', '鞄に、砂時計が三つ', 'Three hourglasses in the bag.', '가방에 모래시계가 세 개 있다.'],
      phone: ['phone', '待ち受けが、砂の落ちる時計', 'The wallpaper is a clock of falling sand.', '배경화면이 모래가 떨어지는 시계다.'] })
  ]
  // 仮装の人間: 人外の手がかりに見えるが、仮装の値札が出ている
  D.COSTUME_TAG = ['tag', '袖口から、衣装の値札が覗く', 'A costume price tag peeks from the sleeve.', '소매 밖으로 의상 가격표가 보인다.']
  // 仮装の人間に人外の台詞を言った時の客の一言
  D.SAY.costume = [['……いや、ただの仮装ですけど', '...it is just a costume, though.', '……그냥 코스프레인데요.']]
  D.SAY.kindMiss = [['……何の話ですか', '...what are you talking about?', '……무슨 말씀이세요?']]
})()
