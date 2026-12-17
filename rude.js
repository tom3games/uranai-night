// デリカシーのない答え。手がかりから読める事を、言わなくていい言い方でズバッと言う。三言語は [ja, en, ko]
(function () {
  // 占い師が言う、デリカシーのない版の決め台詞（その「いま」に当たっている時は図星）
  D.RUDE = {
    t1: ['最近、指輪を外しましたね。外されたのは、あなたの方ですね', 'You took off a ring recently. Or rather, it was taken off you.', '최근에 반지를 뺐네요. 차인 쪽은 당신이죠.'],
    t2: ['その社員証、まだ新品ですね。三日で辞める顔です', 'That staff ID is still brand new. You have the face of someone quitting in three days.', '그 사원증 아직 새 거네요. 3일 만에 그만둘 얼굴이에요.'],
    t3: ['引っ越したばかりですね。ゴミの日、まだ分かってませんね', 'You just moved. You still do not know garbage day, do you.', '이사 온 지 얼마 안 됐죠. 쓰레기 버리는 날, 아직 모르죠.'],
    t4: ['誰かの世話で、自分は後回しですね。その目の下、何年分ですか', 'You look after someone and never yourself. How many years are under those eyes?', '누군가 돌보느라 자기는 뒷전이네요. 그 눈 밑, 몇 년 치예요?'],
    t5: ['人に言えない夢がありますね。たぶん芽は出ません', 'You have a dream you cannot tell anyone. It is probably not going to take off.', '남에게 말 못 할 꿈이 있네요. 아마 싹은 안 틀 거예요.'],
    t6: ['試験、落ちた時の言い訳を、もう考えてますね', 'You already have an excuse ready for when you fail that exam.', '시험 떨어졌을 때 쓸 변명, 벌써 생각해 놨죠.'],
    t7: ['旅帰りですね。お土産、買い忘れましたね', 'Just back from a trip. And you forgot the souvenirs.', '여행에서 막 돌아왔네요. 기념품 깜빡했죠.'],
    t8: ['やめるやめると言って、これで三回目ですね', 'You keep saying you will quit. This is the third time.', '끊는다 끊는다 하더니 이번이 세 번째네요.'],
    t9: ['渡せない気持ち、相手はもう気づいてますよ。みんな知ってます', 'Whoever it is already knows. Everyone knows.', '건네지 못한 마음, 상대는 이미 알아요. 다들 알아요.']
  }
  // 図星で切れる客の捨て台詞（その「いま」ごと）
  D.FURY = {
    t1: ['振ったのは私です！！！', 'I was the one who dumped THEM!!!', '찬 건 나라고요!!!'],
    t2: ['三日じゃありません！　四日です！！', 'It is not three days! It is FOUR!!', '3일 아니에요! 4일이에요!!'],
    t3: ['燃えるごみは水曜です！！　調べました！！', 'Burnables are Wednesday!! I checked!!', '타는 쓰레기는 수요일이에요!! 알아봤다고요!!'],
    t4: ['年数まで数えないでください！！', 'Do not count the years!!', '햇수까지 세지 마세요!!'],
    t5: ['芽は出ます！！　来月！！', 'It WILL take off!! Next month!!', '싹 틀 거예요!! 다음 달에!!'],
    t6: ['言い訳じゃありません、備えです！！', 'It is not an excuse, it is preparation!!', '변명 아니에요, 대비예요!!'],
    t7: ['買いました！！　自分用です！！', 'I did buy some!! They are for ME!!', '샀거든요!! 제 거예요!!'],
    t8: ['四回目です！！', 'It is the FOURTH!!', '네 번째거든요!!'],
    t9: ['えっ、みんな……？？（顔を真っ赤にして走り去る）', 'Everyone...?! (turns bright red and bolts)', '네? 다들……?? (얼굴이 새빨개져서 뛰쳐나감)']
  }
  // 図星で泣いて感謝する客
  D.THANKS = [
    ['……ずっと誰かに、はっきり言ってほしかったんです（号泣）', '...I needed someone to say it straight, all this time. (sobbing)', '……계속 누가 딱 잘라 말해 주길 바랐어요. (오열)'],
    ['ここまで言ってくれた人、初めてです。お代、倍払います', 'No one has ever said it that plainly. I will pay double.', '이렇게까지 말해 준 사람은 처음이에요. 복채 두 배로 낼게요.'],
    ['失礼なのに、なぜか涙が止まりません。また来ます', 'That was rude, but I cannot stop crying. I will be back.', '무례한데 이상하게 눈물이 안 멈춰요. 또 올게요.']
  ]
  // デリカシーのない答えを外した時（普通の外れより強く怒る）
  D.INSULT = [
    ['はあ！？　初対面でそれ言います！？　しかも間違ってますけど！！', 'What?! You say THAT to a stranger?! And you are WRONG!!', '네?! 초면에 그런 말을?! 게다가 틀렸는데요!!'],
    ['失礼にもほどがあります！！　しかも外れ！！　星ゼロにします！！', 'How rude!! And wrong!! Zero stars!!', '무례해도 정도가 있죠!! 게다가 틀렸어요!! 별 0개예요!!'],
    ['塩をまいといてください！！（机を叩いて帰る）', 'Throw salt after me!! (slams the desk and leaves)', '소금 뿌려 놓으세요!! (책상을 쾅 치고 나감)'],
    ['訴えます！　弁護士の友達います！　友達の友達ですけど！！', 'I will sue! I know a lawyer! Well, a friend of a friend!!', '고소할 거예요! 변호사 친구 있어요! 친구의 친구지만요!!']
  ]
  // 客を怒らせすぎて評判が落ちた時の終わり方（見すぎの代わりに出る）
  D.ENDING4B = { t: ['言いすぎ', 'Too Blunt', '너무 직설'], h: ['路地裏で、客に図星を言いまくる占い師', 'Alley Fortune Teller Says the Quiet Part Out Loud', '골목에서 손님한테 정곡만 찌르는 점쟁이'] }
  // 結果に出す一言（デリカシーのない占い師ぶり）。優先順に当てはめる
  D.RUDE_TAG = {
    thanks: ['毒舌で泣かせる占い師', 'Makes them cry with the truth', '독설로 울리는 점쟁이'],
    fury: ['図星で客を怒らせる占い師', 'Gets them angry by being right', '정곡을 찔러 화나게 하는 점쟁이'],
    insult: ['言い方も内容も悪い占い師', 'Rude and wrong', '말투도 내용도 나쁜 점쟁이'],
    mix: ['言い方に難のある占い師', 'Could work on the delivery', '말투가 문제인 점쟁이']
  }

  // 悪評で来る厄介な客（図星で切れた客がいると、同じ夜の後の客がこうなる）。hi=最初の一言（来た理由が分かる）・hit=当てた時・miss=外した時
  D.TROUBLE = {
    friend: {
      hi: ['友達があなたに泣かされたと聞きまして。仕返しに来ました', 'My friend says you made them cry. I am here for revenge.', '친구가 당신 때문에 울었다고 해서요. 복수하러 왔어요.'],
      hit: ['……全部当たってる。友達には「本物だった」と伝えます。仕返しは中止です', '...all correct. I will tell my friend you were real. Revenge is cancelled.', '……다 맞아요. 친구한테 진짜였다고 전할게요. 복수는 취소예요.'],
      miss: ['ほら外れ！　友達に報告します！　星ひとつで！！', 'Wrong! I am telling my friend! One star!!', '틀렸죠! 친구한테 말할 거예요! 별 하나로!!']
    },
    tester: {
      hi: ['口コミを見て来ました。当たるんですよね。当たらないんですよね', 'I read the reviews. You are accurate, right? You are not accurate, right?', '후기 보고 왔어요. 잘 맞힌다던데요. 안 맞힌다던데요.'],
      hit: ['……悔しいので、星五つ書きます。「当たります」と', '...I am annoyed, so I will write five stars. It says "accurate."', '……분하니까 별 다섯 개 쓸게요. "잘 맞힙니다"라고.'],
      miss: ['やっぱり！　今夜中に書き込みます！！', 'I knew it! I am posting tonight!!', '역시! 오늘 밤 안에 올릴 거예요!!']
    },
    dare: {
      hi: ['私にも言ってみなさいよ。泣かない自信がありますから', 'Go on, say it to me too. I am confident I will not cry.', '저한테도 말해 보세요. 안 울 자신 있으니까.'],
      hit: ['……泣いてません。目から水が出ているだけです', '...I am not crying. Water is just coming out of my eyes.', '……안 울어요. 눈에서 물이 나올 뿐이에요.'],
      miss: ['ほら泣かない！　私の勝ち！！', 'See, no tears! I win!!', '봐요, 안 울죠! 제가 이겼어요!!']
    },
    disguise: {
      hi: ['（低い声で）初めてです。さっきの者ではありません。ひげは地毛です', '(in a low voice) First visit. Not the one from before. The mustache is my own.', '(낮은 목소리로) 처음 왔어요. 아까 그 사람 아니에요. 수염은 원래 제 거예요.'],
      hit: ['変装まで見抜かれた……！　さっきは切れてすみません。今回は図星で泣きます', 'You saw through the disguise...! Sorry I stormed out. This time I will just cry.', '변장까지 간파당하다니……! 아까 화내서 죄송해요. 이번엔 울게요.'],
      miss: ['ほら、初対面には当たらない。口コミどおりだ', 'See, you cannot read a stranger. Just like the reviews say.', '봐요, 초면에는 못 맞히네요. 후기 그대로예요.']
    },
    leave: ['ほら、客をじろじろ見る！　口コミどおり！！', 'See, staring at customers! Just like the reviews!!', '봐요, 손님을 빤히 쳐다봐요! 후기 그대로예요!!']
  }
  D.RUDE_TAG.revenge = ['悪評を腕で取り返す占い師', 'Wins back a bad name with skill', '나쁜 평판을 실력으로 되찾는 점쟁이']
  D.RUDE_TAG.worse = ['口コミに口コミを重ねる占い師', 'Bad reviews breed more bad reviews', '악평에 악평을 더하는 점쟁이']
})()
