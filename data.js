// 文言とデータ。三言語は [ja, en, ko] の組。画面に出す所は tr(組) で取る
(function () {
  var L = function (a) { return { ja: a[0], en: a[1], ko: a[2] } }
  // 見る場所（6）。g は小さな絵の名前（game.js の GLYPH）
  var AREAS = ['face', 'hand', 'neck', 'foot', 'bag', 'phone']
  var AREA_NAME = {
    face: L(['顔', 'Face', '얼굴']), hand: L(['手', 'Hands', '손']), neck: L(['首元', 'Neck', '목']),
    foot: L(['足元', 'Feet', '발']), bag: L(['持ち物', 'Bag', '소지품']), phone: L(['スマホ', 'Phone', '폰'])
  }
  // 九つの「いま」。line は決め台詞。clues は見る場所ごとの手がかり（5か所）
  var TRUTHS = [
    { id: 't1', line: ['大事な約束が、ひとつ終わりましたね', 'A promise that mattered has just ended.', '소중한 약속 하나가 막 끝났네요.'], clues: {
      face: ['eye', '目の下が、赤く腫れている', 'The skin under the eyes is red and swollen.', '눈 밑이 빨갛게 부어 있다.'],
      hand: ['ring', '左の薬指に、白い跡', 'A pale band on the left ring finger.', '왼손 약지에 하얀 자국이 있다.'],
      neck: ['chain', 'ペアの首飾りを、外した跡', 'A mark where a matching necklace came off.', '짝 목걸이를 뺀 자국이 있다.'],
      bag: ['charm', '鞄に、ペアお守りの片方だけ', 'Only half of a matching charm on the bag.', '가방에 짝 부적이 한쪽만 달려 있다.'],
      phone: ['phone', '待ち受けが、真っ黒', 'The wallpaper is solid black.', '배경화면이 새까맣다.'] } },
    { id: 't2', line: ['新しい場所で、働き始めましたね', 'You have just started work somewhere new.', '새로운 곳에서 일을 시작했네요.'], clues: {
      face: ['eye', 'まだ、表情が少しこわばっている', 'The face is still a little stiff.', '표정이 아직 조금 굳어 있다.'],
      neck: ['id', '首に、新品の社員証の紐', 'A brand-new staff ID lanyard.', '새 사원증 목걸이 줄이 걸려 있다.'],
      foot: ['shoe', 'ぴかぴかで硬そうな革靴', 'Shiny, stiff leather shoes.', '반짝이고 뻣뻣해 보이는 구두.'],
      bag: ['paper', '鞄に、折り目のない配布資料', 'Uncreased handouts in the bag.', '가방에 접힌 자국 없는 자료가 있다.'],
      phone: ['phone', 'スマホに、初日の集合時間のメモ', 'A note of the first-day meeting time.', '폰에 첫 출근 집합 시간 메모가 있다.'] } },
    { id: 't3', line: ['最近、住む場所が変わりましたね', 'Where you live has changed lately.', '최근에 사는 곳이 바뀌었네요.'], clues: {
      hand: ['box', '指に、段ボールで切った絆創膏', 'A bandage from a cardboard cut.', '골판지에 베인 밴드가 붙어 있다.'],
      neck: ['tan', '首筋が、うっすら日焼けしている', 'A faint tan on the back of the neck.', '목덜미가 살짝 그을렸다.'],
      foot: ['tape', '靴底に、養生テープの切れ端', 'A scrap of masking tape on the sole.', '신발 밑창에 테이프 조각이 붙어 있다.'],
      bag: ['key', '鞄の鍵が、ひとつ増えている', 'One more key on the key ring.', '열쇠가 하나 늘어 있다.'],
      phone: ['map', '地図アプリが、知らない町を開いている', 'A map app open on an unfamiliar town.', '지도 앱이 낯선 동네를 열고 있다.'] } },
    { id: 't4', line: ['いま、誰かの面倒を見ていますね', 'You are taking care of someone right now.', '지금 누군가를 돌보고 있네요.'], clues: {
      face: ['eye', '目の下に、深い影', 'Deep shadows under the eyes.', '눈 밑에 짙은 그늘이 있다.'],
      hand: ['nail', '爪が、深く切りそろえてある', 'Nails cut short and close.', '손톱을 바짝 깎아 놓았다.'],
      neck: ['mark', '肩に、小さな手のような跡', 'A small handprint-like smudge on the shoulder.', '어깨에 작은 손자국 같은 얼룩이 있다.'],
      bag: ['pill', '鞄に、薬の袋とおもちゃが同居', 'Medicine and a toy share the bag.', '가방에 약 봉지와 장난감이 같이 있다.'],
      phone: ['phone', '通知が、病院と学校ばかり', 'Notifications only from a clinic and a school.', '알림이 병원과 학교 것뿐이다.'] } },
    { id: 't5', line: ['人に言えない夢を、追っていますね', 'You are chasing a dream you cannot tell anyone.', '남에게 말 못 할 꿈을 쫓고 있네요.'], clues: {
      face: ['eye', '目だけが、妙に光っている', 'The eyes alone are oddly bright.', '눈만 이상하게 빛난다.'],
      hand: ['brush', '指先に、絵の具とインクの汚れ', 'Paint and ink on the fingertips.', '손끝에 물감과 잉크가 묻어 있다.'],
      neck: ['head', '首に、ヘッドホンの跡', 'A headphone mark around the neck.', '목에 헤드폰 자국이 있다.'],
      bag: ['paper', '鞄に、角の折れた原稿', 'A manuscript with bent corners.', '가방에 모서리가 접힌 원고가 있다.'],
      phone: ['phone', '待ち受けが、誰かの舞台の写真', 'The wallpaper is a photo of someone on stage.', '배경화면이 누군가의 무대 사진이다.'] } },
    { id: 't6', line: ['近いうちに、大事な審査がありますね', 'An important examination is coming soon.', '머지않아 중요한 심사가 있네요.'], clues: {
      face: ['eye', '口の中で、何かを唱え続けている', 'The lips keep reciting something silently.', '입속으로 뭔가를 계속 외고 있다.'],
      hand: ['pen', '手のひらに、赤ペンの字', 'Red pen writing on the palm.', '손바닥에 빨간 펜 글씨가 있다.'],
      neck: ['tie', '結び目を、何度もやり直した形', 'A knot retied again and again.', '매듭을 여러 번 다시 묶은 모양이다.'],
      bag: ['book', '鞄に、付箋だらけの本', 'A book bristling with sticky notes.', '가방에 포스트잇투성이 책이 있다.'],
      phone: ['phone', 'スマホが、タイマー画面のまま', 'The phone is stuck on a timer screen.', '폰이 타이머 화면 그대로다.'] } },
    { id: 't7', line: ['遠くから、戻ってきたばかりですね', 'You have just come back from far away.', '먼 곳에서 막 돌아왔네요.'], clues: {
      face: ['tan', '頬だけ、くっきり日焼けしている', 'A sharp tan on the cheeks only.', '볼만 선명하게 탔다.'],
      hand: ['band', '手首に、旅先で巻いたミサンガ', 'A bracelet tied on a trip.', '손목에 여행지에서 맨 팔찌가 있다.'],
      foot: ['sand', '靴の底に、細かい砂', 'Fine sand in the soles.', '신발 밑창에 고운 모래가 끼어 있다.'],
      bag: ['coin', '鞄に、見慣れない国の小銭', 'Coins from an unfamiliar country.', '가방에 낯선 나라의 동전이 있다.'],
      phone: ['phone', '待ち受けが、海と空だけ', 'The wallpaper is only sea and sky.', '배경화면이 바다와 하늘뿐이다.'] } },
    { id: 't8', line: ['何かを、やめようとしていますね', 'You are trying to quit something.', '무언가를 끊으려 하고 있네요.'], clues: {
      face: ['mouth', '口が、さみしそうに動いている', 'The mouth keeps moving, restless.', '입이 허전한 듯 자꾸 움직인다.'],
      hand: ['hand', '指が、何かを探して動いている', 'The fingers keep searching for something.', '손가락이 뭔가를 찾아 움직인다.'],
      neck: ['patch', '腕に、小さな丸い貼り薬', 'A small round patch on the arm.', '팔에 작고 둥근 패치가 붙어 있다.'],
      bag: ['gum', '鞄に、ガムとあめが山盛り', 'Piles of gum and candy in the bag.', '가방에 껌과 사탕이 수북하다.'],
      phone: ['phone', '待ち受けが、「あと◯日」の数字', 'The wallpaper is a countdown number.', '배경화면이 "D-○" 숫자다.'] } },
    { id: 't9', line: ['渡せずにいる気持ちが、ありますね', 'There is a feeling you have not been able to hand over.', '건네지 못한 마음이 있네요.'], clues: {
      face: ['eye', '何度も、入口のほうを見ている', 'Keeps glancing toward the entrance.', '자꾸 입구 쪽을 쳐다본다.'],
      hand: ['gift', '小さな箱を、握っては離している', 'Gripping and releasing a small box.', '작은 상자를 쥐었다 놓았다 한다.'],
      neck: ['scent', '首元から、真新しい香水の匂い', 'The scent of fresh perfume at the neck.', '목에서 새 향수 냄새가 난다.'],
      bag: ['gift', '鞄の口から、包装紙の端', 'A corner of wrapping paper out of the bag.', '가방 입구로 포장지 끝이 나와 있다.'],
      phone: ['phone', '書きかけのメッセージが、いくつも残る', 'Several unfinished messages left in drafts.', '쓰다 만 메시지가 여러 개 남아 있다.'] } }
  ]
  var ALIEN = {
    id: 'al', line: ['あなた、この星の人ではありませんね', 'You are not from this planet.', '당신, 이 별 사람이 아니군요.'], clues: {
      face: ['ear', '耳の後ろに、細い継ぎ目', 'A thin seam behind the ear.', '귀 뒤에 가느다란 이음매가 있다.'],
      hand: ['hand', '指の関節が、ひとつ多い', 'One extra joint in each finger.', '손가락 마디가 하나 더 많다.'],
      neck: ['neckx', '首に、脈が見えない', 'No pulse shows at the neck.', '목에 맥박이 보이지 않는다.'],
      foot: ['shoe', '靴が、左右で形が違う', 'The two shoes have different shapes.', '신발이 좌우 모양이 다르다.'],
      bag: ['rate', '財布に、地球の通貨の両替表', 'An exchange table for Earth money in the wallet.', '지갑에 지구 화폐 환전표가 있다.'],
      phone: ['star', '待ち受けが、青い星', 'The wallpaper is a blue planet.', '배경화면이 푸른 별이다.'] } }
  var NEUT = {
    face: [['eye', 'とくに目につく所はない', 'Nothing stands out.', '눈에 띄는 점은 없다.'], ['eye', '眉が、きれいに整っている', 'Neatly shaped eyebrows.', '눈썹이 단정하게 정돈되어 있다.'], ['eye', 'まばたきが、少し多い', 'Blinks a little often.', '눈을 약간 자주 깜빡인다.']],
    hand: [['hand', '手は、冷たそう', 'The hands look cold.', '손이 차가워 보인다.'], ['hand', '爪の形が、きれい', 'Nicely shaped nails.', '손톱 모양이 예쁘다.'], ['hand', '手は、膝の上に置いたまま', 'The hands stay in the lap.', '손을 무릎 위에 올려 둔 채다.']],
    neck: [['chain', '襟元は、きちんとしている', 'The collar is tidy.', '옷깃이 단정하다.'], ['chain', '首が、少し固くなっている', 'The neck looks stiff.', '목이 조금 굳어 있다.'], ['chain', 'ほくろが、ひとつある', 'There is one mole.', '점이 하나 있다.']],
    foot: [['shoe', '靴は、ごく普通', 'Perfectly ordinary shoes.', '신발은 평범하다.'], ['shoe', '靴は、少しくたびれている', 'Shoes a little worn.', '신발이 약간 낡았다.'], ['shoe', '靴紐は、ほどけていない', 'The laces are tied.', '신발끈은 풀리지 않았다.']],
    bag: [['bag', '鞄は、ごく普通の大きさ', 'An ordinary-sized bag.', '가방은 평범한 크기다.'], ['bag', '鞄は、口が閉じたまま', 'The bag stays closed.', '가방은 입구가 닫힌 채다.'], ['bag', '鞄を、膝に抱えている', 'Hugging the bag on the lap.', '가방을 무릎에 안고 있다.']],
    phone: [['phone', 'スマホは、伏せたまま', 'The phone lies face down.', '폰은 엎어져 있다.'], ['phone', 'スマホは、電源が切れている', 'The phone is switched off.', '폰은 꺼져 있다.'], ['phone', '画面は、ホームのまま', 'The screen is on the home page.', '화면은 홈 그대로다.']]
  }
  var GENERIC = [
    ['本当は、さみしがり屋ですね', 'Deep down, you are a lonely one.', '사실은 외로움을 타시네요.'],
    ['人に言えない悩みが、ありますね', 'You have worries you cannot share.', '남에게 말 못 할 고민이 있네요.'],
    ['頑張りすぎるところが、ありますね', 'You tend to push yourself too hard.', '너무 애쓰는 면이 있네요.']
  ]
  var SAY = {
    hit: [['……なんで、分かるんですか', '...how do you know that?', '……어떻게 아세요?'], ['……え。まだ何も言ってないのに', '...I have not even said anything.', '……네? 아직 아무 말도 안 했는데.'], ['……そこまで、見えるんですか', '...you can see that far?', '……거기까지 보이세요?']],
    miss: [['……はあ。そうですか', '...hm. If you say so.', '……하아. 그렇군요.'], ['いえ、全然違います', 'No, not at all.', '아니요, 전혀 아닌데요.'], ['……帰ります', '...I am leaving.', '……가 볼게요.']],
    warn: [['……なに見てるんですか', '...what are you looking at?', '……뭘 보시는 거예요?']],
    leave: [['もういいです。失礼します', 'That is enough. Excuse me.', '됐어요. 실례하겠습니다.']],
    generic1: [['……まあ、そうですね', '...well, I suppose so.', '……뭐, 그렇긴 하죠.']],
    generic2: [['それ、誰にでも言えますよね', 'You could say that to anyone.', '그건 아무한테나 할 수 있는 말이죠.']],
    alien: [['あなた、明日いいことありますよ', 'Good things await you tomorrow.', '당신, 내일 좋은 일이 있을 거예요.']]
  }
  var ENDING = [
    { t: ['百発九十九中', '99 for 100', '백발구십구중'] },
    { t: ['よく当たると評判', 'Known to Be Accurate', '잘 맞춘다고 소문남'], h: ['路地裏の母、よく当たる', 'The Alley Mother Gets It Right', '골목의 어머니, 잘 맞춘다'] },
    { t: ['百発……', 'A Hundred Shots...', '백발……'] },
    { t: ['検証動画', 'The Test Video', '검증 영상'], h: ['占い師に同じこと言われるか検証してみた', 'Do fortune tellers all say the same thing? I tested it', '점쟁이한테 똑같은 말 듣는지 검증해봤다'] },
    { t: ['見すぎ', 'Too Much Staring', '너무 쳐다봄'], h: ['路地裏で客をじろじろ見る占い師', 'Alley Fortune Teller Stares Down Customers', '골목에서 손님을 빤히 쳐다보는 점쟁이'] },
    { t: ['宇宙人に見抜かれる', 'Seen Through', '꿰뚫어 보였다'] }
  ]
  var SIGN = { ja: ['百', '発', '百', '中'], en: ['100', 'OUT', 'OF', '100'], ko: ['백', '발', '백', '중'] }
  var SIGN_LEGEND = { ja: '百発九十九中', en: '99 OUT OF 100', ko: '백발구십구중' }
  var UI = {
    title: ['一晩だけ占い師', 'One Night Fortune Teller', '하룻밤만 점쟁이'],
    sub: ['客の体を見て、言い当てろ', 'Read the customer. Say what is true.', '손님을 보고 맞혀라'],
    start: ['店を開ける', 'Open the Shop', '가게 문 열기'],
    total: ['通算 {n}発{h}中', 'TOTAL {n} for {h}', '통산 {n}발 {h}중'],
    zukan: ['エンディング {k}/6', 'Endings {k}/6', '엔딩 {k}/6'],
    how: ['遊び方', 'How to Play', '게임 방법'],
    howBody: [
      ['客の「見る場所」を押して、手がかりを集める', 'Tap where to look and gather clues on the customer.', '보는 곳을 눌러 손님의 단서를 모은다.'],
      ['見るほど分かるが、見すぎると客が警戒する', 'The more you look the more you learn, but they grow wary.', '볼수록 알지만 너무 보면 손님이 경계한다.'],
      ['決め台詞を選んで、当てる。外せば看板が剥がれる', 'Choose the line. A miss peels the sign.', '대사를 골라 맞힌다. 틀리면 간판이 벗겨진다.']
    ],
    look: ['見る', 'Look', '보기'],
    tell: ['占う', 'Tell', '점치기'],
    lookFirst: ['まず、見る場所を選ぶ', 'Pick a place to look.', '먼저 볼 곳을 고른다.'],
    again: ['もう一回', 'Again', '다시 하기'],
    share: ['ポスト', 'Post', '게시'],
    sound: ['音', 'Sound', '소리'],
    ok: ['閉じる', 'Close', '닫기'],
    lang: ['日本語', 'English', '한국어'],
    mute: ['ミュート', 'Mute', '음소거'],
    night: ['今夜', 'Tonight', '오늘 밤'],
    earned: ['稼ぎ ¥{y}', 'Tips ¥{y}', '수입 ¥{y}'],
    shareText: ['一晩だけ占い師で「{e}」。通算{n}発{h}中', 'One Night Fortune Teller: "{e}". Total {n} for {h}', '하룻밤만 점쟁이: "{e}". 통산 {n}발 {h}중'],
    tag: '#一晩だけ占い師',
    loading: ['占いの館を、開けています', 'Opening the parlor', '점집을 여는 중'],
    secret: ['？？？', '???', '???'],
    skip: ['タップで飛ばす', 'Tap to skip', '탭하면 건너뜀']
  }
  window.D = { L: L, AREAS: AREAS, AREA_NAME: AREA_NAME, TRUTHS: TRUTHS, ALIEN: ALIEN, NEUT: NEUT, GENERIC: GENERIC, SAY: SAY, ENDING: ENDING, SIGN: SIGN, SIGN_LEGEND: SIGN_LEGEND, UI: UI }
})()
