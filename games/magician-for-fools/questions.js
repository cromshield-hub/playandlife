// Original four-choice practice items. Keep the key independent of the card order.
export const questions = [
  {
    sentence: 'Please read the rental agreement ______ before signing it.',
    choices: ['careful', 'carefully', 'care', 'carefulness'],
    key: 'carefully', topic: '품사',
    right: '정답이에요. 제 마음도 그렇게 꼼꼼히 읽으실 건가요?',
    wrong: '커피 드실래요? 아직 졸리신가 봐요.',
    why: '어떻게 읽는지 묻는 자리예요. 동사 read를 꾸미는 부사 carefully가 맞아요.'
  },
  {
    sentence: 'All visitors must show ______ identification cards at the front desk.',
    choices: ['they', 'theirs', 'them', 'their'],
    key: 'their', topic: '소유격',
    right: '정답. 저는 신분증 없이도 단번에 알아보겠는데요.',
    wrong: '아, 한 끗 차이네요. 누구의 카드인지부터 볼까요?',
    why: '명사 identification cards 앞에서 방문객들의 소유를 나타내야 하니 their예요. theirs는 명사 없이 혼자 써요.'
  },
  {
    sentence: 'The café across from the library has been open ______ 2018.',
    choices: ['since', 'for', 'during', 'until'],
    key: 'since', topic: '시간 전치사',
    right: '맞았어요. 그 카페, 수업 끝나고 같이 가실래요?',
    wrong: '틀려도 커피 약속은 유효합니다. 2018년을 보시죠.',
    why: '2018년은 문을 연 시점이에요. 그때부터 지금까지니까 since죠. for 뒤에는 two years처럼 기간이 와요.'
  },
  {
    sentence: 'The invitations ______ to all registered guests yesterday.',
    choices: ['send', 'are sending', 'were sent', 'will be sent'],
    key: 'were sent', topic: '수동태',
    right: '정답이에요. 그중 한 장은 제가 직접 썼답니다.',
    wrong: '아쉽군요. 초대장을 보낸 쪽은 따로 있거든요.',
    why: '초대장은 발송되는 대상이고 yesterday는 과거죠. 복수 주어에 맞춘 과거 수동태 were sent예요.'
  },
  {
    sentence: 'The auditorium was nearly full ______ the concert had not yet begun.',
    choices: ['despite', 'although', 'because of', 'during'],
    key: 'although', topic: '접속사',
    right: '정답. 객석이 가득 차도 제 눈엔 한 분만 보이네요.',
    wrong: '아쉬워요. 막이 오르기 전에 뒷부분을 봐 주시겠어요?',
    why: '뒤에 주어와 동사가 모두 있어요. ‘아직 시작하지 않았는데도’라는 대조를 잇는 접속사 although가 필요해요.'
  },
  {
    sentence: 'The exhibition is free, but guests must ______ a seat online in advance.',
    choices: ['reserve', 'repair', 'replace', 'remove'],
    key: 'reserve', topic: '어휘',
    right: '맞아요. 제 옆자리는 벌써 예약해 두었습니다.',
    wrong: '아쉽네요. 빈자리를 남겨 두는 마술을 떠올려 보세요.',
    why: '온라인에서 미리 좌석을 예약한다는 뜻이죠. 이럴 때는 reserve a seat라고 해요.'
  },
  {
    sentence: 'The designer ______ created our new logo will visit the office on Friday.',
    choices: ['whose', 'which', 'whom', 'who'],
    key: 'who', topic: '관계대명사',
    right: '정답이에요. 누가 이렇게 감이 좋으실까.',
    wrong: '아깝군요. 로고를 만든 사람이 누구였더라?',
    why: '앞의 designer는 사람이고, 빈칸은 created의 주어예요. 주격인 who가 맞고 whom은 목적격이에요.'
  },
  {
    sentence: 'The new printer uses ______ electricity than the previous model.',
    choices: ['few', 'little', 'less', 'fewer'],
    key: 'less', topic: '비교급',
    right: '정답. 전기는 덜 쓰고, 눈빛은 더 반짝이는군요.',
    wrong: '아쉽네요. 전구는 세어도 전기 자체는 세기 어렵죠.',
    why: 'than이 있으니 비교급이 필요해요. 셀 수 없는 electricity에는 less, 셀 수 있는 복수 명사에는 fewer를 써요.'
  },
  {
    sentence: 'Ms. Han suggested ______ the rehearsal to a larger room.',
    choices: ['moving', 'to move', 'move', 'moved'],
    key: 'moving', topic: '동명사',
    right: '맞았습니다. 자리를 옮겨도 제 맞은편에 앉아 주시죠.',
    wrong: '아, 이번엔 제 제안을 한번 들어 보시겠어요?',
    why: 'suggest 뒤에 동작을 바로 제안할 때는 동명사를 써요. suggest moving은 리허설 장소를 옮기자고 제안했다는 뜻이죠.'
  },
  {
    sentence: 'By the time the doors opened at nine yesterday, the staff ______ all the chairs.',
    choices: ['will arrange', 'had already arranged', 'are arranging', 'have already arranged'],
    key: 'had already arranged', topic: '과거완료',
    right: '정답이에요. 만나기 전부터 준비했다니, 꼭 제 얘기 같네요.',
    wrong: '아쉽군요. 마지막 비밀은 사건이 일어난 순서예요.',
    why: '어제 아홉 시에 문을 열기 전에 이미 의자를 다 놓았어요. 과거보다 앞선 완료를 나타내는 had already arranged가 맞아요.'
  }
]
