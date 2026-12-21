---
title: "엔코더(encoder): 회전 각을 숫자로 바꾸는 센서의 종류와 원리"
date: 2026-12-21 20:30:00 +0900
categories: [Knowledge, Sensors]
tags: [encoder, sensor, quadrature, resolver, motor-control]
math: true
---

| 항목 | 내용 |
|---|---|
| 이름 | 엔코더 (encoder). 도는 축에 쓰는 것은 rotary encoder (회전 엔코더) |
| 하는 일 | 도는 축의 각도를 전기 신호나 숫자로 바꾼다 |
| 읽는 원리로 나누면 | 광학식, 자석식, 정전 용량식, 유도식, 레졸버 |
| 켰을 때 아는 것으로 나누면 | absolute (절대): 켜자마자 지금 각을 안다 / incremental (증분): 켠 뒤 움직인 양만 안다 |
| 해상도 단위 | 증분식은 PPR·CPR (한 바퀴 펄스·카운트 수), 절대식은 bit (한 바퀴를 $2^n$ 칸으로 나눔) |
| 대표 쓰임새 | 서보 모터 피드백, 산업용 로봇, 차량 견인 모터·조향 (출처는 5절 표) |

## 1. 왜 필요한가: 각도를 모르면 피드백을 걸 수 없다

모터나 로봇 관절을 원하는 자리로 돌리는 제어는 보통 두 부분으로 되어 있다.

첫째는 피드포워드(feedforward)다. "이만큼 돌리려면 전압이 이만큼 든다"를 모델로 미리 계산해 넣는 몫이다.

둘째는 피드백(feedback)이다. 목표 각과 지금 각의 차이(오차)를 보고 고치는 몫이다.

피드포워드만으로는 목표에 정확히 서지 못한다. 마찰, 부하, 배터리 전압이 모델과 조금씩 다르기 때문이다. 그래서 피드백이 남은 오차를 지운다. 그런데 피드백은 "지금 각"과 "지금 속도"를 알아야 계산할 수 있다. 이 두 값을 재는 센서가 엔코더다.

브러시 없는 모터(BLDC, brushless DC motor)는 하나가 더 있다. 모터가 힘을 내려면 회전자(rotor, 모터 안에서 도는 부분)가 지금 어느 각에 있는지 알고 그에 맞는 코일에 전류를 넣어야 한다. 이 일을 commutation (정류, 커뮤테이션)이라 한다. 영구 자석 서보 모터는 켤 때 회전자 각을 알려고 한 바퀴 안의 각을 아는 절대 엔코더를 흔히 단다.[^dynmt]

## 2. 엔코더란

엔코더는 도는 축의 각도를 숫자로 바꾸는 센서다.

이 글에서 쓰는 기호는 두 개다.

- $\theta$ (theta, 세타: 축 각도). 단위는 rad 또는 °(도)다. 한 바퀴는 $2\pi$ rad = 360° 다.
- $\omega$ (omega, 오메가: 축 각속도). 각이 1 초에 얼마나 변하는지다. 단위는 rad/s 다. 1 분에 몇 바퀴인지로 쓰면 rpm (revolutions per minute, 분당 회전수)이다.

## 3. 두 갈래로 나누기

엔코더는 서로 다른 두 기준으로 나눈다. 두 기준은 따로 논다. 예를 들어 자석식이면서 절대식인 제품도 있고, 자석식이면서 증분식인 제품도 있다.

- 무엇으로 읽나: 빛, 자석, 전기 용량, 코일 같은 물리 원리다. 4절에서 다섯 가지를 하나씩 본다.
- 켰을 때 무엇을 아나: 지금 각을 바로 아는지(절대), 움직인 양만 아는지(증분)다. 이 절에서 먼저 본다.

먼저 다섯 원리가 어떻게 생겼는지 한 장으로 본다. 아래 그림은 "센서가 무엇을 보고 각을 아는지"를 비교하려고 그렸다. 회색은 고정된 부분, 주황 테두리는 축과 같이 도는 부분이다.

![엔코더 다섯 방식의 원리 개념도. (가) 광학식: 투과식은 원판 위 LED 빛이 슬릿을 지나 아래 수광 소자에 닿고, 반사식은 LED와 수광 소자가 같은 쪽에 있어 원판 무늬에 반사된 빛을 읽는다. (나) 자석식: 축 끝에 N·S 가 지름 방향으로 나뉜 자석이 붙어 축과 같이 돌고, 그 위 고정 기판의 칩이 자기장 방향을 읽는다. (다) 정전 용량식: 고정된 송신판과 수신판 사이에 사인 무늬 회전자가 돌며 판 사이 전기 용량을 바꾼다. (라) 유도식: 위에서 본 모습. 기판에 그린 구리 코일 위로 금속 날개가 돌며, 자석이 없다. (마) 레졸버: 위에서 본 모습. 교류를 넣는 회전자 코일이 돌고, 90° 엇갈린 SIN·COS 고정 코일에 생긴 전압의 비로 각을 구한다](/assets/img/posts/encoder/encoder-types.png)
_그림 1. 엔코더 다섯 방식의 원리. 새로 그린 개념도이며 크기 비율은 실제와 다르다._

- (가) 광학식: 빛이 지나가거나 반사되는지를 읽는다.
- (나) 자석식: 축 끝 자석이 만드는 자기장의 방향을 읽는다.
- (다) 정전 용량식: 판 사이 전기 용량이 회전에 따라 바뀌는 것을 읽는다.
- (라) 유도식: 금속 조각이 기판 코일의 전압을 바꾸는 것을 읽는다.
- (마) 레졸버: 변압기처럼 감은 두 코일의 전압 비를 읽는다.

각 칸의 자세한 원리는 4절에서 다시 설명한다. 그 전에 둘째 기준인 절대·증분부터 본다. 이 구분을 알아야 4절의 장단점이 읽힌다.

### 3.1 증분식(incremental): 움직인 양만 센다

증분식 엔코더는 축이 조금 돌 때마다 펄스(pulse, 짧게 켜졌다 꺼지는 신호)를 낸다. 제어기는 이 펄스를 세서 켠 뒤 얼마나 돌았는지 안다.

왜 신호가 두 개(A 상, B 상)인가부터 본다. 펄스 하나만 있으면 "돌았다"는 알아도 "어느 쪽으로" 돌았는지는 모른다. 그래서 두 센서를 1/4 주기 어긋나게 둔다. 이렇게 하면 A 와 B 가 90° 엇갈린 사각파가 된다.[^dynquad][^posital] 여기서 90° 는 축의 각이 아니다. 사각파 한 주기를 360° 로 쳤을 때의 각이며 전기각(electrical degree)이라 부른다.

아래 그림은 두 신호의 순서로 방향을 아는 과정을 보려고 만들었다. 원판에는 빛이 지나는 창이 8 개 있다(설명용으로 줄인 수다). 원판이 반시계로 135° 돌고, 잠깐 멈췄다가, 시계로 90° 돌아온다.

![증분식 엔코더 움직이는 그림. 왼쪽에 창 8개가 뚫린 원판이 돌고, 위쪽 고정 센서 A(남색)와 왼쪽 위 고정 센서 B(초록)가 창 위에 있을 때 채워진 원으로 켜진다. 오른쪽에는 A 상과 B 상 사각파가 시간에 따라 그려진다. 파란 바탕의 정방향 구간에서는 A 가 B 보다 1/4 주기 먼저 오르고, 주황 바탕의 역방향 구간에서는 B 가 먼저 오른다. 아래 글자는 4배 체배 카운트와 켠 뒤 돈 각을 보여 주며, 끝에서 카운트 +4, 45° 가 된다](/assets/img/posts/encoder/encoder-quadrature.gif)
_그림 2. 증분식 엔코더의 A·B 상. 새로 그린 설명용 그림이다._

- 왼쪽 원판: 센서 A·B 는 고정이고 원판만 돈다. 센서 원이 채워지면 창 위에 있어 빛을 받는 중(신호 1)이다.
- 오른쪽 위·아래: A 상과 B 상 신호다. 파란 바탕(정방향)에서는 A 가 B 보다 1/4 주기 먼저 오른다. 주황 바탕(역방향)에서는 B 가 먼저 오른다. 제어기는 이 순서를 보고 카운트를 +1 또는 −1 한다.[^dynquad] 어느 쪽 회전에서 A 가 앞서는지는 제품마다 정해 둔다.[^posital]
- 아래 글자: A·B 의 오르는 변과 내리는 변을 모두 세면 창 하나에 4 카운트가 나온다. 이것을 4배 체배(4x decoding, quadrature decoding)라 한다.[^dynquad][^dyncalc] 그림은 창 8 개 × 4 = 한 바퀴 32 카운트다. 135° 를 갔다가 90° 를 돌아오면 카운트는 +4, 각은 4 × 360°/32 = 45° 다.

증분식은 세 번째 신호 Z 상(index, 인덱스)을 내기도 한다. Z 는 한 바퀴에 한 번, 늘 같은 자리에서 펄스를 낸다. 그래서 기준점으로 쓴다.[^dynquad][^posital]

증분식의 약점은 전원이다. 전원이 꺼지면 펄스를 세던 값이 사라진다. 다시 켜면 기준점에서 몇 도인지 모른다. 그래서 기준 자리로 한 번 돌려 0 을 다시 잡는 원점 복귀(homing)가 필요하다.[^om]

### 3.2 절대식(absolute): 켜자마자 지금 각을 안다

절대식 엔코더는 각마다 서로 다른 숫자(코드)를 낸다.[^dynabs] 그래서 전원을 다시 켜도 바로 지금 각을 안다.[^om]

광학식 절대 엔코더는 원판에 고리(track, 트랙) 여러 개를 그린다.[^dynopt] 고리 하나가 2진수 한 자리(bit)다. 고리마다 센서를 하나씩 두면 센서들이 읽은 0·1 묶음이 곧 각이다.

여기서 문제가 하나 있다. 보통 2진수는 이웃한 칸으로 넘어갈 때 여러 자리가 한꺼번에 바뀔 수 있다. 예를 들어 7(0111)에서 8(1000)로 갈 때는 네 자리가 다 바뀐다. 센서 네 개가 정확히 같은 순간에 바뀌지 않으면, 경계에서 엉뚱한 값을 잠깐 읽는다. 그래서 이웃한 칸끼리 한 자리만 다르게 만든 부호를 쓴다. 이것이 그레이 코드(Gray code)다.[^dyngray]

아래 그림은 4 bit 그레이 코드 원판이 실제로 어떻게 생겼는지, 그리고 왜 경계에서 안전한지를 보려고 그렸다.

![4 bit 그레이 코드 원판과 비교 표. (가) 16칸으로 나뉜 원판에 고리 4개가 있고, 진한 칸은 1, 흰 칸은 0이다. 칸 5 에 놓인 고정 센서 4개(주황 점)가 0111 을 읽는다. (나) 칸 4~9 의 2진수와 그레이 코드를 나란히 놓고 바로 위 칸에서 바뀐 자리를 빨간 글자로 표시했다. 7에서 8로 갈 때 2진수는 네 자리가 바뀌고 그레이 코드는 한 자리만 바뀐다](/assets/img/posts/encoder/encoder-gray-code.png)
_그림 3. 절대식 원판의 그레이 코드. 새로 그린 설명용 그림이다._

- (가) 4 bit 원판이다. 4 bit 는 한 바퀴를 $2^4 = 16$ 칸으로 나눈다는 뜻이다. 한 칸은 360°/16 = 22.5° 다. 안쪽 고리가 가장 높은 자리, 바깥 고리가 가장 낮은 자리다. 주황 점 네 개는 고정된 센서다. 원판이 칸 5 에 있으면 센서는 0111 을 읽는다. 이 값을 표에서 찾으면 칸 5 다.
- (나) 이웃한 칸끼리 바뀌는 자리 수다. 2진수는 칸 6 에서 두 자리, 칸 8 에서 네 자리가 바뀐다. 그레이 코드는 어느 칸에서든 한 자리만 바뀐다. 그래서 경계에서 잘못 읽어도 바로 옆 칸 값이 될 뿐이다.

<details markdown="1">
<summary>그레이 코드 만드는 식 펼치기</summary>

칸 번호 $n$ 을 2진수로 쓰고, 한 자리 오른쪽으로 민 값과 자리마다 XOR(exclusive OR, 배타적 논리합: 두 자리가 다르면 1)을 한다.

$$
g = n \oplus (n \gg 1)
$$

여기서 $\oplus$ (XOR, 엑스오어)는 자리별 배타적 논리합이고, $n \gg 1$ 은 $n$ 을 오른쪽으로 한 자리 민 값이다. 예를 들어 $n = 5$ 는 0101 이다. 한 자리 밀면 0010 이다. 둘을 XOR 하면 0111 이다. 그림 3 의 칸 5 값과 같다.

왜 이웃끼리 한 자리만 다른가. $n$ 에 1 을 더하면 맨 아래부터 연속된 1 들이 0 이 되고 그 위 0 하나가 1 이 된다. 바뀐 자리들은 서로 붙어 있다. 그러면 "자기 자리와 바로 위 자리가 다른가"를 적는 $g$ 에서는 바뀐 덩어리의 맨 위 경계 한 곳만 값이 달라진다.

</details>

### 3.3 한 바퀴 안의 각만 아는가: 싱글턴과 멀티턴

절대식도 대부분 한 바퀴 안의 각만 안다. 이것을 single-turn (싱글턴)이라 한다. 한 바퀴를 넘으면 다시 0 부터 센다.[^dynmt]

몇 바퀴째인지까지 알아야 하는 곳이 있다. 예를 들어 나사 축으로 직선 이동을 만드는 기구는 축이 여러 바퀴 돈다. 이때는 multi-turn (멀티턴) 엔코더를 쓴다. 바퀴 수를 세는 방법은 대표적으로 세 가지다.[^dynmt]

- 기어 원판: 기어로 줄인 둘째 원판이 첫째 원판의 바퀴 수를 읽는다.
- Wiegand wire (위건드 선): 한 바퀴마다 이 선이 스스로 펄스를 내고, 그 펄스의 힘으로 바퀴 수를 센다. 그래서 전지 없이도 센다.
- 전지(battery backup): 꺼진 동안에도 전지로 바퀴 수를 센다. 증분식에 덧붙이기도 한다. 다만 꺼진 동안 사람이 축을 돌리면 그 몫을 놓칠 수 있다고 제조사 문서는 적는다.

## 4. 다섯 방식 하나씩 보기

이제 첫째 기준인 "무엇으로 읽나"를 하나씩 본다. 그림 1 의 (가)~(마) 칸 순서와 같다.

### 4.1 광학식(optical): 빛

광학식은 LED (light-emitting diode, 발광 다이오드) 빛을 무늬 있는 원판에 비추고, 빛을 받는 소자(photodetector, 수광 소자)로 그 빛이 오는지 안 오는지를 읽는다.[^dynopt]

빛을 읽는 방법은 두 가지다.

- 투과식(transmissive): 그림 1 (가)의 왼쪽이다. LED 와 수광 소자가 원판 양쪽에 마주 본다. 원판에는 투명한 창과 막힌 칸이 번갈아 있다. 빛이 창을 지나 수광 소자에 닿으면 1, 막히면 0 이다.[^bcm][^ssky]
- 반사식(reflective): 그림 1 (가)의 오른쪽이다. LED 와 수광 소자가 원판 같은 쪽에 있다. 원판에는 빛을 잘 반사하는 칸과 흡수하는 칸이 번갈아 있다. 반사가 잘 되고 덜 되는 차이를 읽는다.[^bcm]

투과식은 빛이 통과하느냐 막히느냐라 밝고 어두운 차이(대비)가 크다.[^bcm] 반사식은 부품을 한쪽에만 두니 납작하게 만들기 좋다(구조에서 바로 나오는 이점, 추정).

- 강점: 해상도와 정밀도가 높다. 자석식과 견주면 더 높은 해상도와 정밀도를 낼 수 있다고 제조사 문서는 적는다.[^ssky]
- 약점: 빛이 지나는 길이 가려지면 틀린다. 그래서 먼지·기름·습기에 약하다.[^ssky][^dynmag] 유리나 플라스틱 원판은 진동과 심한 온도에 상할 수 있다.[^ssky]

위 강점·약점의 근거 중 일부는 정전 용량식 엔코더를 파는 회사의 글이다.[^ssky] 경쟁 방식의 약점을 강조하는 쪽으로 쓰였을 수 있다. 그래서 먼지·습기 약점은 다른 제조사 문서와 겹쳐 확인했다.[^dynmag]

### 4.2 자석식(magnetic): 자기장

자석식은 도는 자석이 만드는 자기장을 칩이 읽는다. 자석을 붙이는 방식은 두 가지다.

- 축 끝에 자석 하나(on-axis, 축 위 배치): 축 끝에 작은 원통 자석을 붙이고 바로 위에 칩을 고정한다. 그림 1 (나)가 이 방식이다.
- 축 옆에 자석(off-axis, 축 밖 배치): 축 끝을 쓸 수 없을 때 쓴다. 고리 자석을 축에 끼우고 칩을 옆에 둔다. 제대로 배치하면 on-axis 와 같은 정확도를 낼 수 있다고 한 칩 제조사는 적는다.[^nve] 둘레에 N·S 를 여러 개 번갈아 새긴 바퀴나 고리를 센서가 지나며 읽는 방식도 있다.[^dynmag]

on-axis 방식의 원리를 본다. 자석은 지름 방향 자화(diametrical magnetization) 자석이다. 원통을 세로로 반 나눠 한쪽은 N, 한쪽은 S 가 되게 만든 것이다.[^allegro][^tiduc] 축이 돌면 자석도 같이 돈다. 그러면 칩 자리의 자기장 방향도 같이 돈다. 칩은 이 방향을 읽는다. 자석의 N→S 방향이 곧 축의 각도다.

아래 그림은 칩이 실제로 무엇을 재서 각을 내는지 보려고 만들었다. 자석이 한 바퀴 조금 넘게 돈다.

![자석식 엔코더 움직이는 그림. 왼쪽은 위에서 본 원통 자석으로, 빨강 N 반쪽과 파랑 S 반쪽이 돌고, 가운데 점선 네모(고정된 칩) 위 초록 화살표가 N에서 S 쪽 자기장 방향을 가리키며 함께 돈다. 오른쪽 그래프에는 칩이 재는 가로 성분 Bx(cos)와 세로 성분 By(sin)가 시간에 따라 그려진다. 아래 글자는 atan2 로 계산한 각과 12 bit 출력 값을 보여 주고, 한 바퀴를 넘으면 다시 0° 부터 센다는 안내가 나온다](/assets/img/posts/encoder/encoder-magnet.gif)
_그림 4. 자석식 엔코더에서 칩이 읽는 자기장 방향. 새로 그린 설명용 그림이다._

- 왼쪽: 자석만 돌고 칩(점선 네모)은 고정이다. 초록 화살표는 칩 자리에서 자기장이 가리키는 방향이다.
- 오른쪽 그래프: 칩은 자기장을 가로 성분 $B\_x$ (B sub x, 비 엑스)와 세로 성분 $B\_y$ (B sub y, 비 와이) 둘로 나눠 잰다. 자석이 일정하게 돌면 두 성분은 각각 cos·sin 모양 파형이 된다.
- 아래 글자: 칩은 두 성분으로 각을 계산한다. 그 각을 12 bit 숫자로 내보낸다. 12 bit 는 한 바퀴를 $2^{12} = 4096$ 칸으로 나눈다는 뜻이다. 한 칸은 약 0.088° 다. 한 바퀴를 넘으면 값이 다시 0 부터 시작한다. 이 칩은 한 바퀴 안의 각만 아는 절대식이다.

핵심 식은 하나다.

$$
\theta = \operatorname{atan2}(B_y,\ B_x)
$$

$\operatorname{atan2}$ (arctangent 2, 아크탄젠트 투)는 두 값의 부호까지 보고 0~360° 전 범위의 각을 돌려주는 함수다.

<details markdown="1">
<summary>유도 과정 펼치기: 두 성분에서 각이 나오는 이유</summary>

칩 자리의 자기장 세기를 $B$ 라 하자. 자기장 방향이 0° 에서 $\theta$ 만큼 돌았으면 두 성분은 다음과 같다.

$$
B_x = B \cos\theta, \qquad B_y = B \sin\theta
$$

둘을 나누면 세기 $B$ 가 사라진다.

$$
\frac{B_y}{B_x} = \tan\theta
$$

그래서 자석이 조금 약해지거나 틈이 조금 벌어져 $B$ 가 바뀌어도 각은 그대로다. 다만 $\tan$ 는 180° 마다 같은 값이 돌아온다. 예를 들어 45° 와 225° 가 같은 값이다. 그래서 $B\_x$, $B\_y$ 의 부호를 함께 보는 $\operatorname{atan2}$ 로 0~360° 중 하나를 고른다.

</details>

칩이 자기장을 읽는 소자는 몇 가지가 있다.

- Hall (홀) 소자: 자기장 세기에 비례하는 전압을 내는 반도체 소자다.[^tiamr][^dynmag] 처리 회로와 한 칩에 넣기 좋다.[^dynmag] 한 각도 센서 제조사는 홀 소자를 둥글게 늘어놓은 구조(CVH, circular vertical Hall)로 각을 잰다.[^allegro]
- AMR (anisotropic magnetoresistance, 이방성 자기 저항): 자기장의 세기가 아니라 방향에 따라 저항이 바뀌는 소자다. 출력이 반 바퀴(180°)마다 되풀이된다. 그래서 혼자서는 180° 까지만 가린다. 홀 소자를 덧붙여 360° 로 넓히는 칩이 있다.[^tiamr]
- TMR (tunneling magnetoresistance, 터널 자기 저항): 자기 저항 소자의 한 종류다. 출력 신호가 커서 약한 자기장에서도 동작하는 각도 센서가 있다.[^nve]

예를 들어 CTRE 의 CANcoder 안내서는 지름 방향 자화 자석의 자기장을 읽어 12 bit 정밀도로 회전 위치를 잰다고 적는다. 절대 위치와 상대 위치를 둘 다 낸다고도 적는다.[^ctre]

- 강점: 닿는 부분이 없다. 먼지·습기·충격·심한 온도에 강하다.[^dynmag] 홀 소자 엔코더는 센서와 처리 회로를 칩 하나에 넣어 작게 만든다.[^dynmag]
- 약점: 근처 모터 같은 다른 자기장에 흔들릴 수 있다. 해상도와 정밀도는 보통 광학식보다 낮다.[^ssky] 자석 면 위의 자기장이 고르지 않아서, 자석과 칩의 중심이 어긋나면 오차가 생긴다.[^allegro]

### 4.3 정전 용량식(capacitive): 전기장

두 금속판 사이에는 전기를 잠깐 담아 두는 성질이 있다. 이것을 전기 용량(capacitance, 커패시턴스)이라 한다. 판의 겹친 넓이나 모양이 바뀌면 전기 용량도 바뀐다. 정전 용량식은 이 변화를 읽는다.

구조는 그림 1 (다)처럼 세 부분이다.[^ssky]

- 송신판(고정): 고주파 기준 신호를 낸다.
- 회전자(축과 같이 돎): 사인 모양 무늬가 그려져 있다. 돌면서 송신 신호를 정해진 방식으로 바꾼다.
- 수신판(고정): 바뀐 신호를 받는다. 칩이 이 변화를 풀어 회전량으로 바꾼다.

제조사는 이 원리가 디지털 캘리퍼(digital caliper, 전자식 버니어 캘리퍼스)와 같다고 설명한다.[^ssky]

- 강점: LED 가 없어 전류를 적게 쓴다. 제조사는 6~18 mA 라고 적는다. 먼지·기름에 광학식보다 강하다. 해상도를 소프트웨어로 바꿀 수 있다.[^ssky]
- 약점: 판 사이가 공기면, 공기의 유전율(permittivity, 전기장이 물질을 지나는 정도)이 온도와 습기에 따라 바뀐다. 그래서 밀봉하지 않으면 결로나 습도 변화가 큰 곳에 맞지 않는다.[^servo] 이 내용은 유도식 엔코더를 파는 회사의 글에서 왔다. 경쟁 방식의 약점을 강조했을 수 있다.

### 4.4 유도식(inductive): 기판 코일

유도식은 자석 대신 기판(PCB, printed circuit board, 인쇄 회로 기판)에 그린 코일과 금속 조각을 쓴다.[^renips]

원리는 이렇다. 송신 코일 하나에 교류를 흘려 교류 자기장을 만든다. 그 위로 금속 조각이 지나가면 금속 안에 맴돌이 전류(eddy current, 에디 전류)가 생긴다. 맴돌이 전류는 근처 자기장을 바꾼다. 그러면 수신 코일 두 벌에 생기는 전압이 금속 조각의 자리에 따라 달라진다. 칩은 이 전압으로 각을 계산한다.[^ren3226] 그림 1 (라)에서 구리선이 기판 코일, 회색 날개가 금속 조각이다.

- 강점: 자석이 없다. 그래서 바깥 자기장의 영향을 받지 않는다. 코일을 기판에 그리니 값싸게 만들 수 있다.[^renips] on-axis 와 off-axis 둘 다 되고, 절대식과 증분식 둘 다 된다.[^renips]
- 약점: 코일이 칩 밖 기판에 있다. 그래서 축 크기와 배치에 맞게 코일 무늬를 따로 설계한다. 제조사가 코일 설계를 돕는 웹 도구를 따로 내놓았다.[^renips] 이 설계 부담은 약점으로 볼 수 있다(추정).

한 제조사는 유도식을 모터 정류, 산업용 로봇, 차량 페달·조향 각 측정에 쓰라고 내놓는다.[^renips]

### 4.5 레졸버(resolver): 회전 변압기

레졸버는 도는 변압기다.[^dynres][^tissz] 변압기는 한쪽 코일에 교류를 넣으면 다른 쪽 코일에 전압이 생기는 장치다. 레졸버는 두 코일이 겹치는 각에 따라 생기는 전압의 크기가 달라지게 만든 것이다.

구조와 동작은 다음과 같다.[^dynres][^tissz][^tiloa]

- 한 코일(그림 1 (마)의 주황 회전자 코일)에 교류를 넣는다. 이것을 여자(excitation, 익사이테이션)라 한다.
- 서로 90° 엇갈린 두 코일에 전압이 생긴다. 이 둘을 SIN 코일, COS 코일이라 부른다.
- SIN 코일 전압의 크기는 각의 sin 에, COS 코일 전압의 크기는 각의 cos 에 비례한다.
- 두 전압의 비로 각을 구한다.

그림 1 (마)는 회전자 코일에 교류를 넣고 고정자 코일 두 개에서 읽는 구조를 그렸다. 어느 쪽에 교류를 넣는지는 제품 구조마다 다르다. TI 글은 고정자에 교류를 넣고 회전자 쪽에서 읽는 그림으로 설명한다.[^tissz] 회전자에 코일 없이 철심 모양만으로 신호를 나누는 레졸버(variable reluctance resolver, 가변 자기 저항형)도 있다.[^tiloa] 어느 구조든 "90° 엇갈린 두 출력의 비로 각을 구한다"는 점은 같다.

핵심 식은 자석식과 같은 모양이다.

$$
\theta = \operatorname{atan2}(V_{\sin},\ V_{\cos})
$$

여기서 $V\_{\sin}$ (V sine, 브이 사인)과 $V\_{\cos}$ (V cosine, 브이 코사인)은 두 출력 코일 전압의 크기다.

<details markdown="1">
<summary>유도 과정 펼치기: 왜 전압의 비를 쓰나</summary>

여자 전압의 크기를 $E$, 코일 사이 전압 비율을 $k$ 라 하자. 축이 $\theta$ 만큼 돌았으면 두 출력 전압의 크기는 다음과 같다.

$$
V_{\sin} = k E \sin\theta, \qquad V_{\cos} = k E \cos\theta
$$

둘을 나누면 $kE$ 가 사라진다.

$$
\frac{V_{\sin}}{V_{\cos}} = \tan\theta
$$

그래서 온도가 바뀌어 코일 저항이 바뀌거나 여자 전압이 조금 흔들려도, 두 코일에 같이 걸리는 변화라면 각은 그대로다. Dynapar 문서도 이 비율 방식이 두 코일에 비슷하게 들어온 잡음을 줄이고 온도 보상이 된다고 설명한다.[^dynres] 부호까지 보아 0~360° 를 고르는 일은 자석식처럼 $\operatorname{atan2}$ 가 한다.

</details>

레졸버의 출력은 아날로그 전압이다. 그래서 숫자 각으로 바꾸는 회로가 따로 든다. 이것을 RDC (resolver-to-digital converter, 레졸버-디지털 변환기)라 한다. 여자 전압을 만드는 증폭기와, 출력 신호를 다듬는 회로도 함께 든다.[^tissz]

- 강점: 안에 전자 부품이 없다. 그래서 높은 온도, 먼지, 충격·진동, 방사선에 강하고 수명이 길다.[^dynres][^tissz] 한 바퀴에 sin·cos 한 주기가 나오는 레졸버(single speed)는 한 바퀴 안의 절대 각을 준다.[^dynres]
- 약점: 여자 증폭기·신호 회로·RDC 를 따로 갖춰야 한다. 부품을 따로따로 꾸리면 부품값과 기판 넓이가 커진다고 TI 글은 적는다.[^tissz]
- 대표 쓰임새: 서보 모터 피드백, 산업용 로봇, 하이브리드·전기차 견인 인버터, 전동 조향, 항공기 구동기.[^dynres][^tissz]

## 5. 한눈에 비교

칸마다 근거 문서를 각주로 달았다.

| 방식 | 읽는 것 | 강점 | 약점 | 대표 쓰임새 |
|---|---|---|---|---|
| 광학식 | 원판 무늬를 지나거나 반사된 빛[^dynopt][^bcm] | 해상도·정밀도가 높다[^ssky] | 먼지·기름·습기에 약하다[^ssky][^dynmag]. 원판이 진동·온도에 상할 수 있다[^ssky] | 모터 폐루프 위치 피드백[^om]. 모션 제어 시장에서 오래 주류였다[^ssky] |
| 자석식 | 도는 자석의 자기장 방향[^allegro][^dynmag] | 먼지·습기·충격·온도에 강하다[^dynmag]. 칩 하나로 작다[^dynmag] | 바깥 자기장에 흔들린다. 해상도가 보통 광학식보다 낮다[^ssky]. 자석 정렬 오차[^allegro] | 산업 자동화·차량 센서와 구동기의 축 각도[^allegro]. 제철·제지 공장처럼 험한 곳의 속도·위치[^dynmag] |
| 정전 용량식 | 판 사이 전기 용량 변화[^ssky] | 전류가 적다. 먼지·기름에 강하다. 해상도를 바꿀 수 있다[^ssky] | 밀봉하지 않으면 결로·습도 변화에 약하다[^servo] | 모터 정류·위치 피드백용 모듈 엔코더[^ssky] |
| 유도식 | 금속 조각이 바꾼 기판 코일 전압[^ren3226] | 자석이 없어 자기장 잡음에 강하다. 기판 코일이라 값싸다[^renips] | 코일을 용도마다 설계한다[^renips] | 모터 정류, 산업용 로봇, 차량 페달·조향[^renips] |
| 레졸버 | 두 코일 전압의 비[^dynres][^tissz] | 고온·먼지·진동·방사선에 가장 강하다. 수명이 길다[^dynres][^tissz] | 여자 회로와 RDC 가 따로 든다[^tissz] | 서보 모터, 산업용 로봇, 전기차 견인 모터, 전동 조향, 항공[^dynres][^tissz] |

"정밀도가 가장 높다", "가장 강하다" 같은 순위는 제품마다 다르다. 위 표는 각 방식의 흔한 경향이다. 실제로 고를 때는 제품 자료표의 숫자로 비교한다.

## 6. 해상도와 속도 계산

### 6.1 해상도 단위 읽기

해상도(resolution)는 한 바퀴를 몇 칸으로 나눠 읽는지다.[^dyncalc]

- bit: 절대식에 쓴다. $n$ bit 는 한 바퀴를 $2^n$ 칸으로 나눈다는 뜻이다. 12 bit 는 4096 칸, 한 칸 약 0.088° 다. 14 bit 는 16384 칸, 한 칸 약 0.022° 다.
- PPR (pulses per revolution, 한 바퀴 펄스 수): 증분식에 쓴다. 보통 A 상 하나가 한 바퀴에 내는 펄스 수다.
- CPR: 회사마다 뜻이 다르다. 한 바퀴 주기 수(cycles per revolution)로 쓰는 곳도 있고, 4배 체배 뒤 카운트 수(counts per revolution)로 쓰는 곳도 있다.[^usdcpr][^usdppr][^wpienc] 그래서 숫자만 보지 말고 제품 문서의 정의를 확인한다.

증분식은 4배 체배를 하면 한 바퀴 카운트가 펄스 수의 4 배가 된다. 예를 들어 2500 PPR 엔코더는 한 바퀴 10000 카운트를 낸다.[^dynquad]

필요한 해상도는 가장 작게 구분해야 할 각 $I$ 에서 거꾸로 구한다. 한 바퀴에 필요한 칸 수는 $360° / I$ 다.[^dyncalc] 예를 들어 0.1° 까지 구분하려면 3600 칸이 든다. 절대식이면 이보다 큰 가장 가까운 $2^n$ 인 4096 칸, 곧 12 bit 를 고른다.

증분식은 속도 한계도 함께 본다. 엔코더 회로가 낼 수 있는 최대 신호 주파수가 정해져 있기 때문이다. 예를 들어 최대 125 kHz 인 엔코더를 1000 rpm 으로 돌리면, 한 바퀴에 낼 수 있는 펄스는 최대 7500 개다.[^dyncalc]

### 6.2 증분 펄스로 속도 구하기

피드백에는 각만큼 속도도 필요하다. 증분식은 속도를 직접 내지 않는다. 그래서 카운트로 속도를 계산한다. 방법은 두 가지다.[^tieqep]

먼저 기호를 정한다.

- $C$ (counts per revolution, 한 바퀴 카운트 수, 씨): 4배 체배까지 한 뒤의 값이다.
- $T$ (period, 계산 주기, 티): 속도를 몇 초마다 계산하는지다.
- $\Delta N$ (delta N, 델타 엔): 주기 $T$ 동안 늘어난 카운트 수다.
- $\Delta t$ (delta t, 델타 티): 카운트 하나가 늘 때까지 걸린 시간이다.

**방법 ① 정해진 시간 동안 센다(빠를 때 좋음).**

$$
\omega \approx \frac{2\pi}{C} \cdot \frac{\Delta N}{T}
$$

**방법 ② 카운트 하나 사이의 시간을 잰다(느릴 때 좋음).**

$$
\omega \approx \frac{2\pi}{C} \cdot \frac{1}{\Delta t}
$$

<details markdown="1">
<summary>유도 과정 펼치기: 두 식이 나오는 과정</summary>

카운트 하나는 한 바퀴 $2\pi$ rad 를 $C$ 로 나눈 각이다. 그래서 카운트 $N$ 에서 각은 다음과 같다.

$$
\theta = \frac{2\pi}{C} N
$$

속도는 각이 변하는 빠르기다. 짧은 시간 동안의 변화로 근사한다.

$$
\omega = \frac{d\theta}{dt} \approx \frac{\theta_k - \theta_{k-1}}{t_k - t_{k-1}}
$$

여기서 아래 첨자 $k$ 는 $k$ 번째 계산 때의 값이다. 분모를 고정하면 방법 ①이다. 시간 $T$ 를 정해 두고 그동안 늘어난 카운트 $\Delta N$ 을 넣는다. 분자를 고정하면 방법 ②다. 카운트 하나만큼 각을 정해 두고 그 사이 걸린 시간 $\Delta t$ 를 잰다. 두 식은 TI 의 eQEP 안내서에 있는 두 근사식과 같은 뜻이다.[^tieqep]

</details>

두 방법은 약점이 서로 반대다.[^tieqep]

- 방법 ①은 느릴 때 거칠다. $\Delta N$ 이 정수라서 속도가 한 칸씩 뛴다. 한 칸은 $2\pi / (C T)$ rad/s 다. TI 안내서의 예는 $C$ = 2000, 계산 주기 400 Hz ($T$ = 2.5 ms)다. 이때 한 칸은 0.2 바퀴/s, 곧 12 rpm 이다. 12 rpm 보다 느리면 대부분 0 으로 읽힌다.
- 방법 ②는 빠를 때 거칠다. $\Delta t$ 가 매우 짧아져서 시간을 재는 타이머 한 칸의 오차가 크게 보인다. 예를 들어(이 숫자는 설명용 계산) $C$ = 2000, 타이머 1 µs 일 때 6000 rpm 이면 $\Delta t$ = 5 µs 다. 타이머 한 칸 1 µs 가 20 % 오차다. 60 rpm 이면 $\Delta t$ = 500 µs 라 0.2 % 다.

그래서 넓은 속도 범위를 다루면 느릴 때는 ②, 빠를 때는 ①로 바꿔 쓰는 방법을 TI 안내서가 소개한다.[^tieqep]

절대식으로 속도를 구할 때도 방법 ①과 같다. 한 주기 동안 각 변화를 시간으로 나눈다. 다만 싱글턴은 한 바퀴를 넘으면 값이 0 으로 돌아온다. 그래서 359° 에서 1° 로 바뀌면 −358° 가 아니라 +2° 로 고쳐 읽어야 한다. 각 변화를 늘 −180°~+180° 안으로 접어 넣으면 된다. 이 방법이 맞으려면 한 계산 주기 동안 축이 반 바퀴보다 적게 돌아야 한다(접기 방식에서 바로 나오는 조건).

## 7. 고를 때 보는 것

위에서 본 내용을 고르는 순서로 다시 모으면 이렇다.

1. 켜자마자 각이 필요한가. 필요하면 절대식이다. 원점 복귀를 해도 되면 증분식도 된다.
2. 여러 바퀴를 세야 하나. 그러면 멀티턴이다. 바퀴 수를 기어로 셀지, 위건드 선이나 전지로 셀지 본다.
3. 해상도는 얼마나 필요한가. 가장 작게 구분할 각 $I$ 로 $360° / I$ 칸을 구하고, 그보다 큰 bit 나 PPR 을 고른다.
4. 최고 속도에서 신호 주파수가 한계 안인가. 증분식은 PPR × rpm / 60 이 엔코더와 제어기의 최대 주파수를 넘지 않아야 한다.
5. 어떤 환경에 두나. 먼지·기름이 많으면 광학식을 피한다. 모터 같은 강한 자기장 옆이면 자석식은 배치와 차폐를 따진다. 결로가 생기면 정전 용량식은 밀봉을 따진다. 아주 뜨겁거나 진동이 심하면 레졸버를 본다.
6. 어디에 다나. 축 끝을 쓸 수 있으면 on-axis, 축이 관통하거나 끝이 막혀 있으면 off-axis 나 속이 빈 축(hollow shaft) 제품을 본다.
7. 기어 앞인가 뒤인가. 모터 축에 단 엔코더는 기어 뒤쪽의 틈(backlash, 백래시: 맞물린 기어 사이 작은 빈틈)과 비틀림을 보지 못한다. 출력 축의 실제 각이 중요하면 출력 축에 단다(구조에서 바로 나오는 판단).
8. 출력 신호가 제어기와 맞나. 증분식은 A·B·Z 사각파, 절대식은 SPI·SSI 같은 직렬 통신이나 CAN 버스 등 제품마다 다르다.[^dyngray][^nve][^ctre]

CPR 같은 숫자는 회사마다 뜻이 다르니, 비교 전에 제품 문서의 정의를 꼭 맞춘다.[^usdppr][^wpienc]

## 8. 출처

번호는 본문의 각주 번호와 같다. 링크는 2026-12-21 에 열어 확인했다. 제조사 문서는 자기 제품에 유리하게 쓰였을 수 있어, 경쟁 방식의 약점은 가능하면 다른 회사 문서와 겹쳐 보았다.

[^dynmt]: Dynapar, "Single-Turn vs Multi-Turn Encoders" — 싱글턴·멀티턴 정의, 영구 자석 서보 모터 기동 때 회전자 위치, 기어·Wiegand·전지 방식, 꺼진 동안 움직이면 위치를 놓침. <https://www.dynapar.com/Knowledge/Single-Turn-vs-Multi-Turn-Encoders/>
[^dynquad]: Dynapar, "Quadrature Encoder" — A·B 두 트랙 90 전기각 차이, 앞선 채널로 방향 판별, 한 바퀴에 한 번 Z(index), 2배·4배 체배와 2500 PPR → 10000 예. <https://www.dynapar.com/Technology/Encoder_Basics/Quadrature_Encoder/>
[^posital]: POSITAL, "Incremental Encoder Interface" — A·B 90° 차이, 시계 방향이면 A 가 앞섬, Z 는 한 바퀴에 한 번 같은 자리, 방향 설정 가능. <https://www.posital.com/en/incremental-encoder-interface>
[^dyncalc]: Dynapar, "How to Calculate Encoder Resolution" — 해상도 = 한 바퀴 PPR 또는 bit, N = 360/I, 최대 주파수와 rpm 으로 PPR 상한(125 kHz·1000 rpm → 7500 PPR), 4배 체배. <https://www.dynapar.com/knowledge/encoder-basics/encoder-how-to-guides/how-to-calculate-encoder-resolution>
[^om]: Oriental Motor, "Incremental Encoders vs Absolute Encoders" — 모터 폐루프 피드백의 광학 엔코더 예, 증분식은 전원이 꺼지면 기준 대비 위치를 잃고 원점 복귀가 필요, 절대식은 위치를 유지. <https://blog.orientalmotor.com/incremental-encoders-vs-absolute-encoders>
[^dynabs]: Dynapar, "Absolute Rotary Encoders" — 위치마다 고유한 디지털 값, 전원 고장 뒤 복귀가 나음. <https://www.dynapar.com/technology/absolute-rotary-encoders>
[^dyngray]: Dynapar, "Gray Code Encoders" — 그레이 코드는 한 단계에 한 bit 만 바뀜, 2진 병렬 출력은 여러 bit 가 바뀜, 병렬·직렬(SSI) 출력. <https://www.dynapar.com/knowledge/encoder-basics/encoder-interface-protocols/gray-code-encoders/>
[^dynopt]: Dynapar, "Optical Encoders" — LED·센서·원판·고정 마스크 구성, 동심 트랙과 창, 자리마다 다른 창 무늬, 인덱스 트랙. <https://www.dynapar.com/knowledge/encoder-basics/encoder-technology/optical-encoders/>
[^bcm]: Broadcom, "Reflective Encoders White Paper" — 투과식은 창과 막힌 칸을 빛이 수직으로 지나 대비가 좋음, 반사식은 설계 조건이 다름. <https://docs.broadcom.com/doc/Reflective-Encoders-White-Paper>
[^ssky]: Same Sky(옛 CUI Devices), "Capacitive, Magnetic, and Optical Encoders – Comparing the Technologies" — 세 방식 원리, 광학식은 먼지·기름에 약하고 해상도가 높음, 자석식은 모터 자기 간섭·낮은 해상도, 정전 용량식 구성·캘리퍼 원리·6~18 mA·해상도 변경. 정전 용량식 제조사의 글. <https://www.sameskydevices.com/blog/capacitive-magnetic-and-optical-encoders-comparing-the-technologies>
[^servo]: Servotecnica, "Inductive vs capacitive encoders" — 공기 유전율이 온도·습기에 따라 바뀜, 밀봉하지 않으면 결로·습도 변화 환경에 맞지 않음. 유도식 엔코더 공급사의 글. <https://servotecnica.com/en/encoder-induttivi-vs-encoder-capacitivi/>
[^dynmag]: Dynapar, "Magnetic Encoders" — 자극 바퀴·홀 소자·박막 자기 저항 소자, 먼지·습기·온도·충격에 강함, 광학 원판은 먼지·습기로 오염, 홀 엔코더는 센서와 처리 회로가 한 칩, 제철·제지·목재 공장 쓰임새. <https://www.dynapar.com/knowledge/encoder-basics/encoder-technology/magnetic-encoders>
[^allegro]: Allegro MicroSystems, "Guidelines for Using Allegro Angular Sensors" — on-axis·off-axis 배치, 원형 수직 홀(CVH) 각도 센서, 지름 방향 자화 원판 자석, 자석 면 위 자기장이 고르지 않음, 산업 자동화·차량 센서와 구동기. <https://www.allegromicro.com/en/insights-and-innovations/technical-documents/hall-effect-sensor-ic-publications/guidelines-for-using-allegro-angular-sensors>
[^tiduc]: Texas Instruments, TIDUC07 "Sensor Location" — 지름 방향 자석으로 on-axis·in-plane·off-axis 위치 비교. <https://www.ti.com/document-viewer/lit/html/TIDUC07/GUID-DA017255-D98A-4E31-A2E8-8B719B3006FB.html>
[^nve]: NVE, "Off-Axis Angle Sensing with NVE Angle Sensors" — TMR 각도 센서(SPI 출력 제품 포함), 출력이 커서 낮은 자기장에서 동작, 고리 자석 off-axis 배치로 on-axis 와 같은 정확도 가능. <https://www.nve.com/Downloads/SB-SA-02_Off-Axis-Angle-Sensing.pdf>
[^tiamr]: Texas Instruments, SLYA085 (AMR 각도 센서 보정) — 홀·GMR·TMR 은 자기장 세기에 비례하는 출력, AMR 은 방향에 따라 저항이 바뀜, AMR 은 보통 180° 까지만 가림, 홀 래치를 더해 360° 로 넓힘. <https://ti.com/lit/SLYA085>
[^ctre]: CTR Electronics, "CANcoder User's Guide" — 지름 방향 자화 자석의 자기장을 읽어 12 bit 정밀도로 회전 위치, 절대·상대 위치 모두 냄, CAN 버스. <https://store.ctr-electronics.com/content/user-manual/CANCoder%20User%27s%20Guide.pdf>
[^renips]: Renesas, "Inductive Position Sensors" — 자석 없음·자기장 잡음 영향 없음, 값싼 기판 코일과 금속 표적, on-axis·off-axis, 절대·증분, 모터 정류·산업용 로봇·차량 페달·조향, 코일 설계 웹 도구. <https://www.renesas.com/en/products/sensor-products/inductive-position-sensors>
[^ren3226]: Renesas, RAA2P3226 제품 설명 — 맴돌이 전류 원리, 송신 코일 하나와 수신 코일 두 벌 위로 움직이는 금속 표적을 검출. <https://www.renesas.com/en/products/raa2p3226>
[^dynres]: Dynapar, "Resolvers" — 회전 변압기, 90° 엇갈린 sin·cos 권선, 교류 여자, 각 = 두 출력 비의 arctan, 비율 방식의 잡음 감소·온도 보상, 전자 부품이 없어 고온·충격·진동·방사선·오염에 강함, single speed 는 절대값, 별도 변환기 필요, 쓰임새. <https://www.dynapar.com/knowledge/encoder-basics/encoders-vs-resolvers/resolvers/>
[^tissz]: Texas Instruments, SSZTA98 "TI Resolver Interface Offers Integration Benefits in Industrial Drives and HEV/EV" — 변압기 같은 동작, 여자 증폭기·AFE·RDC 필요, 고온·먼지·진동에 강하고 수명이 김, 산업용 로봇·HEV/EV 견인 인버터·전동 조향, 개별 부품 구성의 부품값·기판 넓이 부담. <https://www.ti.com/lit/pdf/sszta98>
[^tiloa]: Texas Instruments, SLOA338 "Application of Class-D Amplifiers in Resolver and LVDT Exciters" — 1차 코일 하나와 직각인 SIN·COS 2차 코일, 가변 자기 저항형 레졸버. <https://www.ti.com/lit/pdf/sloa338>
[^tieqep]: Texas Instruments, SPRUG74 "Enhanced Quadrature Encoder Pulse (eQEP) Module Reference Guide" — 고정 시간 근사와 고정 위치 근사 두 속도 식, 500 라인·4배 = 2000 카운트·400 Hz 에서 12 rpm 해상도 예, 저속·고속 전환. <https://www.ti.com/lit/pdf/sprug74>
[^usdcpr]: US Digital, Glossary "Cycles Per Revolution" — CPR 을 한 바퀴 직교 주기 수로 정의, 200 CPR 은 체배에 따라 200·400·800 위치. <https://www.usdigital.com/support/resources/glossary/cycles-per-revolution/>
[^usdppr]: US Digital, Glossary "Pulses Per Revolution" — 이 회사는 PPR 을 4배 체배 뒤 펄스 수로 씀, 다른 회사는 같은 약자를 다르게 씀. <https://www.usdigital.com/support/resources/glossary/pulses-per-revolution/>
[^wpienc]: WPILib, "Encoders - Hardware" — CPR·PPR 약자가 출처마다 다른 뜻으로 쓰임, 제품 문서 확인 권고. <https://docs.wpilib.org/en/stable/docs/hardware/sensors/encoders-hardware.html>
