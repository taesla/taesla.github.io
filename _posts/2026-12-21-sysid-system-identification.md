---
title: "SysId(시스템 식별): 피드포워드·피드백 게인을 재는 WPILib 도구"
date: 2026-12-21 20:00:00 +0900
categories: [Knowledge, Motor]
tags: [모터 제어, 피드포워드]
math: true
image: { path: /assets/img/covers/sysid-system-identification.png, alt: 전압과 속도 기록에 맞춘 직선 }
description: "모터가 전압에 어떻게 반응하는지 네 번 움직여 재고, 그 기록에서 피드포워드와 피드백 게인을 계산하는 SysId의 원리와 쓰는 차례를 정리한다."
---

| 항목 | 내용 |
|---|---|
| 이름 | SysId (System Identification, 시스템 식별) |
| 만든 곳 | WPILib (FRC 로봇 제어 소프트웨어 라이브러리) |
| 하는 일 | 모터에 정해진 전압을 넣어 움직임을 기록하고, 피드포워드 계수와 피드백 게인을 계산한다 |
| 결과 | $k\_S$, $k\_V$, $k\_A$ (+ $k\_G$), 추천 $k\_P$, $k\_D$ |
| 지금 코드 위치 | [wpilibsuite/allwpilib](https://github.com/wpilibsuite/allwpilib) 저장소 안 sysid 폴더 |
| 공식 문서 | [docs.wpilib.org → System Identification](https://docs.wpilib.org/en/stable/docs/software/advanced-controls/system-identification/index.html) |

## 1. 왜 필요한가: 게인을 손으로 맞추면 생기는 문제

모터 제어는 보통 두 부분으로 나뉜다.

첫째는 피드포워드(feedforward)다. "이 속도를 내려면 전압이 이만큼 필요하다"를 미리 계산해 넣는 몫이다.

둘째는 피드백(feedback)이다. 목표와 실제의 차이(오차)를 보고 고치는 몫이다. PID (Proportional-Integral-Derivative, 비례·적분·미분, 피아이디) 제어기의 $k\_P$ (k sub P, 케이 피: 오차 1당 더하는 전압)와 $k\_D$ (k sub D, 케이 디: 오차가 변하는 빠르기 1당 더하는 전압)가 여기에 든다.

이 숫자들을 손으로 맞추면 세 가지 문제가 생긴다.

- 시간이 오래 걸린다. 값을 바꾸고, 돌려 보고, 눈으로 판단하는 일을 수십 번 반복한다.
- 피드백이 피드포워드 몫까지 떠안는다. 그러면 오차가 생긴 뒤에야 전압이 나가서 늘 한 박자 늦는다.
- 기구가 바뀌면 처음부터 다시 한다. 기어비나 무게가 바뀌면 맞춰 둔 값이 맞지 않는다.

해결의 실마리는 모터가 꽤 단순한 물리 법칙을 따른다는 점이다. 전압과 움직임 사이의 관계식 모양은 미리 안다. 모르는 것은 식 안의 계수 몇 개뿐이다. 그러니 실험으로 계수만 재면 된다. 이렇게 입력과 출력을 재서 모델 계수를 찾는 일을 시스템 식별(system identification)이라 부른다.

## 2. SysId는 무엇인가

SysId는 WPILib이 만든 시스템 식별 도구다.[^intro] WPILib은 FRC (FIRST Robotics Competition, 퍼스트 로보틱스 대회) 로봇에 쓰는 공식 제어 소프트웨어 라이브러리다.[^frcdocs]

SysId는 두 부분으로 되어 있다.[^intro]

- 로봇 코드 쪽 루틴: 모터에 정해진 전압을 넣고 전압·위치·속도를 기록한다.
- PC 쪽 분석 앱: 기록 파일을 읽어 모델 계수와 진단 그래프를 보여 준다.

다루는 기구는 세 가지 모델로 나뉜다.[^intro]

- Simple motor (단순 모터): 플라이휠, 회전 포탑, 수평 슬라이드처럼 중력이 움직임에 끼지 않는 기구
- Elevator (엘리베이터): 중력이 늘 같은 크기로 당기는 수직 기구
- Arm (팔): 각도에 따라 중력 몫이 달라지는 회전 기구

### 2.1 많이들 쓰는 이유: 근거 등급

"FRC 팀이 게인을 얻을 때 많이 쓰는 도구"라는 말의 근거를 등급별로 나누면 이렇다.

| 근거 | 등급 |
|---|---|
| WPILib 설치 프로그램에 SysId가 기본으로 들어 있다[^intro][^doc2022] | 공식 |
| WPILib 공식 문서가 고급 제어(advanced controls) 절에서 SysId를 계수 측정 방법으로 안내한다[^intro][^ffwpilib] | 공식 |
| 모터 제어기 회사 CTRE가 Phoenix 6 문서에 "SysId Integration" 절을 따로 두고 연동 방법을 안내한다[^ctre] | 공식(제조사) |
| REV 장치는 WPILib 문서가 Team 6328의 비공식 로거 URCL을 안내한다[^routine] | 공식 문서가 안내하는 커뮤니티 도구 |
| REV 회사 자체 문서의 SysId 안내 | 확인 못 함 |
| 실제로 몇 팀이 쓰는지 통계 | 확인 못 함 |

정리하면 "많이 쓴다"는 통계로 확인한 사실이 아니다. 공식 설치본에 들어 있고 큰 모터 회사 문서가 연동을 안내한다는 정황으로 본 추정이다.

## 3. 모델 식: 전압은 어디에 쓰이나

SysId가 재는 식은 다음과 같다.[^dcff]

$$
V = k_S \operatorname{sgn}(v) + k_V\, v + k_A\, a
$$

처음 보는 기호부터 풀면 이렇다.

- $V$ (voltage, 모터 전압, 브이): 모터에 넣은 전압. 단위는 V.
- $v$ (velocity, 속도, 소문자 브이): 기구가 움직이는 빠르기. 직선 기구는 m/s, 회전 기구는 rad/s.
- $a$ (acceleration, 가속도, 에이): 속도가 변하는 빠르기. 단위는 m/s².
- $\operatorname{sgn}(v)$ (signum, 부호 함수, 시그넘): $v$가 양수면 +1, 음수면 −1이다. 마찰은 늘 움직이는 반대 방향으로 걸리므로 방향만 따로 떼어 쓴다.
- $k\_S$ (k sub S, 케이 에스): 마찰을 넘기는 데 드는 전압. 단위는 V. WPILib 문서는 정지 마찰(static friction)을 넘는 전압이라 부른다.
- $k\_V$ (k sub V, 케이 브이): 속도 1을 유지하는 데 드는 전압. 단위는 V·s/m.
- $k\_A$ (k sub A, 케이 에이): 가속도 1을 내는 데 드는 전압. 단위는 V·s²/m.

즉 식은 "전압 = 마찰 넘기기 몫 + 속도 유지 몫 + 가속 몫"이라는 전압 나눠 쓰기(voltage balance)다.

### 3.1 식은 어디서 나오나: 직류 모터 식에서 유도

왜 하필 이 모양인지 직류 모터의 기본 식에서 따라가 본다. 먼저 쓸 기호를 정한다.

- $\omega$ (omega, 모터 축 각속도, 오메가)
- $I$ (current, 모터 전류, 아이)
- $R$ (resistance, 모터 권선 저항, 알)
- $K\_e$ (back-EMF constant, 역기전력 상수, 케이 이): 모터가 돌면 발전기처럼 거꾸로 생기는 전압의 비율
- $K\_t$ (torque constant, 토크 상수, 케이 티): 전류 1 A당 나오는 토크
- $J$ (moment of inertia, 관성 모멘트, 제이): 돌리기 어려운 정도
- $\tau\_c$ (Coulomb friction torque, 쿨롱 마찰 토크, 타우 씨): 속도와 상관없이 일정한 마찰
- $b$ (viscous friction coefficient, 점성 마찰 계수, 비): 속도에 비례해 커지는 마찰

① 전기 쪽부터 본다. 넣은 전압은 권선 저항에서 떨어지는 몫과 역기전력을 이기는 몫으로 나뉜다. 코일의 인덕턴스는 뺀다. 전류는 기계가 움직이는 것보다 훨씬 빨리 자리 잡기 때문이다(흔히 쓰는 근사).

$$
V = R\, I + K_e\, \omega
$$

② 기계 쪽을 본다. 모터 토크 $K\_t I$에서 마찰을 뺀 만큼이 축을 가속한다.

$$
J\, \dot{\omega} = K_t\, I - \tau_c \operatorname{sgn}(\omega) - b\, \omega
$$

여기서 $\dot{\omega}$ (omega dot, 각가속도, 오메가 닷)는 $\omega$가 변하는 빠르기다.

③ ②를 전류에 대해 풀면 $I = \left( J \dot{\omega} + \tau\_c \operatorname{sgn}(\omega) + b\, \omega \right) / K\_t$다. 이것을 ①에 넣으면 다음이 된다.

$$
V = \underbrace{\frac{R\, \tau_c}{K_t}}_{k_S} \operatorname{sgn}(\omega)
  + \underbrace{\left( K_e + \frac{R\, b}{K_t} \right)}_{k_V} \omega
  + \underbrace{\frac{R\, J}{K_t}}_{k_A} \dot{\omega}
$$

세 덩어리가 그대로 $k\_S$, $k\_V$, $k\_A$다. 각 계수의 물리 뜻도 여기서 읽힌다.

- $k\_S$: 마찰 토크를 이기려고 흘려야 하는 전류가 저항에서 먹는 전압이다.
- $k\_V$: 대부분 역기전력이다. 빨리 돌수록 모터가 거꾸로 내는 전압이 커져서 그만큼 더 넣어야 한다. WPILib 문서도 $k\_V$를 역기전력(counter-electromotive force)과 속도에 따른 손실로 설명한다.[^dcff]
- $k\_A$: 관성을 이기려고 흘려야 하는 전류가 저항에서 먹는 전압이다. 무거운 기구일수록 커진다.

기어비와 바퀴 반지름은 $\omega$를 $v$로 바꿀 때 곱하는 상수일 뿐이다. 그래서 식의 모양은 그대로이고 계수 값만 바뀐다. 이 식이 FRC 구동계에서 실제로 잘 맞는다는 측정은 FRC Team 449의 2017년 논문에 있다.[^p449]

### 3.2 중력이 끼는 기구: 엘리베이터와 팔

중력이 있으면 항이 하나 더 붙는다.[^intro][^doc2020]

- 엘리베이터: 무게가 늘 같은 힘으로 아래로 당긴다. 그래서 상수 $k\_G$ (k sub G, 케이 지: 중력을 버티는 전압)를 더한다.

$$
V = k_G + k_S \operatorname{sgn}(v) + k_V\, v + k_A\, a
$$

- 팔: 팔이 수평일 때 중력 토크가 가장 크고, 똑바로 섰을 때 0이다. 그래서 $k\_G \cos\theta$를 더한다. 여기서 $\theta$ (theta, 팔 각도, 세타)는 수평에서 잰 각이다.[^armjd]

$$
V = k_G \cos\theta + k_S \operatorname{sgn}(\dot{\theta}) + k_V\, \dot{\theta} + k_A\, \ddot{\theta}
$$

$\dot{\theta}$는 팔의 각속도, $\ddot{\theta}$ (theta double dot, 각가속도, 세타 더블 닷)는 팔의 각가속도다.

## 4. 시험 4종: 무엇을 왜 돌리나

식의 계수가 3~4개뿐이어도, 아무렇게나 움직인 기록으로는 잘 갈라지지 않는다. 그래서 SysId는 계수마다 잘 드러나도록 설계한 시험 네 개를 돌린다.[^routine]

아래 그림은 네 시험에서 전압(칸마다 위 그래프)과 속도(칸마다 아래 그래프)가 시간에 따라 어떻게 바뀌는지 보려고 그렸다. 실측이 아니다. 모델 식 $V = k\_S \operatorname{sgn}(v) + k\_V v + k\_A a$에 예시 계수($k\_S$ 0.5 V, $k\_V$ 2.0 V·s/m, $k\_A$ 0.4 V·s²/m)를 넣어 계산한 값이다.

![시험 네 가지의 전압과 속도. quasistatic은 1초에 1 V씩 7 V까지 올리고, 처음 0.5초는 멈춰 있다가 곧게 빨라짐. dynamic은 7 V를 한 번에 넣어 3.25 m/s에 다가감. 뒤 방향은 부호만 반대](/assets/img/posts/sysid/sysid-tests.svg "천천히 올리면 가속이 거의 없고, 한 번에 올리면 처음에 크게 가속함 (모형 계산)")

- (가) quasistatic 앞: 전압을 초당 1 V씩 천천히 올린다. 처음 0.5초는 전압이 $k\_S$보다 작아 움직이지 않는다. 그 뒤로는 속도가 전압을 따라 거의 직선으로 오른다.
- (나) quasistatic 뒤: (가)와 같은 시험을 반대 방향으로 한다.
- (다) dynamic 앞: 0.2초에 전압을 7 V로 한 번에 올린다. 속도는 처음에 빠르게 오르다가 일정 속도에 다가간다.
- (라) dynamic 뒤: (다)와 같은 시험을 반대 방향으로 한다.

### 4.1 왜 천천히 올리나 (quasistatic, 준정적)

quasistatic (준정적, 콰이저스태틱)은 "거의 정지 상태처럼 천천히"라는 뜻이다. 전압을 아주 천천히 올리면 속도도 아주 천천히 바뀐다. 그러면 가속도 $a$가 거의 0이 되어 가속 몫 $k\_A a$가 사라진다.[^routine][^p449] 남는 식은 $V \approx k\_S \operatorname{sgn}(v) + k\_V v$ 하나의 직선이다. 이 직선에서 $k\_S$와 $k\_V$를 바로 읽을 수 있다. 기본 올림 속도는 1 V/s다.[^routine]

### 4.2 왜 계단을 주나 (dynamic, 동적)

quasistatic 시험만으로는 $k\_A$를 알 수 없다. 가속도가 거의 0이라서 $k\_A$가 얼마든 전압이 거의 같기 때문이다. 그래서 dynamic (동적, 다이내믹) 시험에서는 큰 전압을 한 번에 넣어 일부러 크게 가속시킨다.[^routine] 그러면 가속 몫 $k\_A a$가 전압의 큰 부분을 차지해 눈에 보인다. 기본 계단 전압은 7 V다.[^routine]

### 4.3 왜 앞뒤 둘 다 하나

이유는 두 가지다.

- 계수를 가르기 위해서다. $k\_S \operatorname{sgn}(v)$는 방향이 바뀌면 부호가 바뀌는 항이다. 두 방향 기록이 모두 있어야 "방향 따라 부호가 바뀌는 몫"과 다른 항이 갈라진다. 엘리베이터에서 특히 중요하다. 올라갈 때는 $k\_G + k\_S$, 내려갈 때는 $k\_G \- k\_S$가 들기 때문이다. 두 방향을 다 재야 $k\_G$와 $k\_S$를 나눌 수 있다(모델 식에서 바로 나오는 해석).
- 기구를 제자리로 돌려놓기 위해서다. 앞 시험 직후 뒤 시험을 돌리면 기구가 대체로 출발점 근처로 돌아온다.[^routine]

### 4.4 돌리는 순서

전체 흐름은 다음 여섯 단계다.[^routine][^run][^load]

1. 로봇 코드에 `SysIdRoutine`을 만든다. 전압을 모터에 넣는 함수와 전압·위치·속도를 기록하는 함수를 넘긴다.
2. 네 시험 명령을 버튼에 묶는다. 버튼을 누르고 있는 동안만 돌게 해서 위험할 때 손을 떼면 멈추게 한다.
3. 네 시험을 모두 돌린다. 시험 하나의 기본 시간 한도는 10초다.
4. `DataLogTool`로 로봇에서 로그 파일(WPILog)을 꺼낸다.
5. SysId 앱에서 로그를 열고 Test State·Position·Velocity·Voltage 칸에 해당 기록을 끌어 넣는다. 기구 종류(분석 종류)를 고르고 Load를 누른다.
6. 진단 그래프를 확인한 뒤 피드포워드 계수와 피드백 게인을 읽는다.

로봇 코드 쪽 뼈대는 공식 문서 예제 기준으로 다음과 같다(Java).[^routine]

```java
// 기본 설정(1 V/s, 7 V, 10 s)으로 루틴 만들기
SysIdRoutine routine = new SysIdRoutine(
    new SysIdRoutine.Config(),
    new SysIdRoutine.Mechanism(this::voltageDrive, this::logMotors, this));

// 버튼에 묶을 시험 명령
public Command sysIdQuasistatic(SysIdRoutine.Direction direction) {
  return routine.quasistatic(direction);  // kForward 또는 kReverse
}
public Command sysIdDynamic(SysIdRoutine.Direction direction) {
  return routine.dynamic(direction);
}
```

기록 방식은 셋 중 하나를 쓴다.[^routine][^ctre]

- WPILib 기본: `SysIdRoutine`이 WPILog 파일에 직접 남긴다.
- CTRE 장치: Phoenix 6의 `SignalLogger`로 기록하고 Tuner X로 WPILog로 바꾼다. CTRE 문서는 이 방식이 CAN 지연과 20 ms 주기 한계를 피한다고 설명한다.
- REV 장치: Team 6328이 만든 비공식 로거 URCL (Unofficial REV-Compatible Logger)을 쓴다.

## 5. 최소제곱으로 계수 구하기

시험 네 개를 돌리면 시각마다 ($V$, $v$, $a$) 묶음이 수백~수천 개 생긴다. 이 점들에 모델 식이 가장 잘 맞는 계수를 고르는 방법이 최소제곱이다. OLS (Ordinary Least Squares, 보통 최소제곱, 오엘에스)는 "식이 예측한 값과 잰 값의 차이"를 제곱해 모두 더한 합이 가장 작아지는 계수를 고른다.[^intro][^srcff]

아래 그림은 계수가 점들에서 어떻게 읽히는지 보려고 그렸다. 그림 1과 같은 예시 계수($k\_S$ 0.5, $k\_V$ 2.0, $k\_A$ 0.4)로 만든 값에 잡음을 섞었다. 정답 계수를 알고 있으니 최소제곱이 정답을 되찾는지도 함께 볼 수 있다.

![시험 점에 맞춘 직선. quasistatic의 전압과 속도는 절편 kS 0.52, 기울기 kV 1.99. dynamic의 남은 전압과 가속도는 원점을 지나고 기울기 kA 0.38. 정답은 0.5, 2.0, 0.4. quasistatic 점은 약 0.2 V 벗어남](/assets/img/posts/sysid/sysid-fit.svg "맞춘 직선의 절편이 kS, 기울기가 kV와 kA이고 정답에 가까움 (예시 값)")

- (가) quasistatic 시험 점이다. 가로는 속도, 세로는 전압이다. 앞 방향(파랑)과 뒤 방향(주황) 점이 각각 직선 위에 놓인다. 직선이 세로축과 만나는 높이(절편)가 $k\_S$이고 기울기가 $k\_V$다. 앞 방향은 $+k\_S$, 뒤 방향은 $\-k\_S$에서 출발한다. 앞 방향 점은 선보다 살짝 위, 뒤 방향 점은 살짝 아래에 있다. 1 V/s로 천천히 올려도 작은 가속이 남기 때문이다. 이 예시에서 가속도는 올림 속도 1 V/s를 $k\_V$로 나눈 약 0.5 m/s²이다. 그래서 가속 몫 $k\_A a$는 약 0.2 V다.
- (나) dynamic 시험 점이다. 전압에서 마찰 몫과 속도 몫을 빼고 남은 전압을 세로에, 가속도를 가로에 놓았다. 남은 전압은 가속 몫 $k\_A a$ 뿐이라 원점을 지나는 직선이 된다. 그 기울기가 $k\_A$다.

결과는 $k\_S \approx 0.52$, $k\_V \approx 1.99$, $k\_A \approx 0.38$이다. 정답 0.5, 2.0, 0.4와 가깝다. (가)의 작은 가속 몫도 네 시험을 한 번에 맞추면 $k\_A$ 항이 흡수한다. 그래서 따로따로 맞출 때보다 $k\_S$가 덜 틀어진다. 이 예시에서 quasistatic 점만 따로 직선으로 맞추면 $k\_S$가 약 0.69로 나왔다.

### 5.1 SysId 안에서는 실제로 어떻게 푸나

그림 2는 이해를 돕게 두 칸으로 나눠 그렸다. 실제 SysId는 네 시험 점을 모두 한 번에 최소제곱으로 푼다. 이때 전압이 아니라 가속도를 결과 쪽(종속 변수)에 둔다.[^srcff] 소스 코드 주석은 가장 잡음이 큰 값을 결과 쪽에 둘 때 최소제곱이 가장 잘 맞기 때문이라고 설명한다. 속도를 미분해 얻는 가속도가 가장 잡음이 크다.

모델 식을 가속도에 대해 풀면 다음과 같다.

$$
a = \underbrace{\frac{1}{k_A}}_{\beta} V \;
    \underbrace{-\, \frac{k_V}{k_A}}_{\alpha} v \;
    \underbrace{-\, \frac{k_S}{k_A}}_{\gamma} \operatorname{sgn}(v)
$$

최소제곱으로 $\alpha$ (alpha, 속도 앞 계수, 알파), $\beta$ (beta, 전압 앞 계수, 베타), $\gamma$ (gamma, 부호 항 계수, 감마)를 구한다. 그다음 거꾸로 풀어 계수를 얻는다.[^srcff]

$$
k_A = \frac{1}{\beta}, \qquad k_V = -\frac{\alpha}{\beta}, \qquad k_S = -\frac{\gamma}{\beta}
$$

엘리베이터는 상수 항 하나를, 팔은 $\cos$와 $\sin$ 항을 더 넣어 같은 방식으로 푼다. 팔에서 $\sin$ 항까지 넣는 이유는 엔코더 0 점이 수평과 어긋난 각도(offset)까지 함께 찾기 위해서다.[^srcff]

### 5.2 결과를 믿어도 되는지: 진단 지표

SysId 앱은 맞춘 결과가 믿을 만한지 숫자와 그래프로 보여 준다.[^diag]

- Simulated velocity R² (시뮬레이션 속도 결정계수, 알 스퀘어): 찾은 계수로 잡음 없이 다시 돌린 속도가 실제 속도를 얼마나 설명하는지다. 0.9를 넘으면 잘 맞은 편이다.
- Acceleration R² (가속도 결정계수): 진동 때문에 보통 0.5를 잘 넘지 않는다. 0.2보다 낮으면 $k\_A$ 값을 의심한다.
- 시간 그래프 모양: quasistatic 속도는 거의 직선, dynamic 속도는 지수 함수처럼 일정 속도에 다가가야 한다.

## 6. 얻은 값 쓰기: 피드포워드 코드

WPILib에는 세 모델에 맞춘 피드포워드 클래스가 있다.[^ffwpilib]

| 기구 | 클래스 | 생성자 계수 순서 |
|---|---|---|
| 단순 모터 | `SimpleMotorFeedforward` | $k\_S$, $k\_V$, $k\_A$ |
| 엘리베이터 | `ElevatorFeedforward` | $k\_S$, $k\_G$, $k\_V$, $k\_A$ |
| 팔 | `ArmFeedforward` | $k\_S$, $k\_G$, $k\_V$, $k\_A$ |

속도 제어에서 피드포워드와 피드백을 함께 쓰는 짧은 예는 다음과 같다(Java).[^smffjd][^pidjd]

```java
SimpleMotorFeedforward ff = new SimpleMotorFeedforward(kS, kV, kA);
PIDController pid = new PIDController(kP, 0.0, 0.0);  // 속도 루프는 SysId 가 kP 만 준다

double volts = ff.calculate(targetVelocity)                 // 피드포워드: 알고 있는 몫
             + pid.calculate(measuredVelocity, targetVelocity); // 피드백: 남은 오차
motor.setVoltage(volts);
```

몇 가지를 지킨다.

- 출력은 전압이다. WPILib 문서는 `setVoltage()`로 넣으라고 권한다. 배터리 전압이 처져도 같은 전압이 나가도록 보정하기 때문이다.[^ffwpilib]
- 단위를 맞춘다. SysId에서 m와 m/s로 쟀으면 코드의 목표값도 m/s로 넣는다. Java는 단위를 검사해 주지 않는다.[^ffwpilib]
- 가속도까지 넣고 싶으면 `calculateWithVelocities(현재 속도, 다음 속도)`를 쓴다. 예전 `calculate(velocity, acceleration)` 형태는 2025 판부터 없어질 예정(deprecated)이다.[^smffjd]

## 7. 피드백 게인: LQR로 추천받기

SysId는 피드백 게인 $k\_P$, $k\_D$도 추천한다. 계산에는 LQR (Linear-Quadratic Regulator, 선형 이차 조정기, 엘큐알)을 쓴다.[^gains]

LQR은 "오차를 얼마나 참을지"와 "전압을 얼마나 쓸지" 사이의 균형점을 계산한다. WPILib은 Bryson's rule (브라이슨 규칙)로 두 허용값을 비용 식의 무게로 바꾼다.[^ss]

$$
\text{비용} = \sum_{k} \left( \frac{e_k^{2}}{q^{2}} + \frac{u_k^{2}}{r^{2}} \right)
$$

- $e\_k$ (error, 오차, 이 케이): $k$번째 주기의 목표와 실제의 차이
- $u\_k$ (control effort, 제어 전압, 유 케이): $k$번째 주기에 넣은 피드백 전압
- $q$ (Max Acceptable Error, 허용 오차, 큐): 이 정도 오차는 참겠다는 값
- $r$ (Max Acceptable Control Effort, 허용 전압, 소문자 알): 이 정도 전압까지는 쓰겠다는 값

$q$를 작게 잡으면 오차를 더 싫어하게 되어 게인이 커진다. $r$을 크게 잡아도 게인이 커진다. 게인이 크면 목표를 빨리 따라가지만 동작이 거칠어지고 부품이 빨리 닳는다.[^gains] 허용 전압은 배터리 전압 12 V를 넘기지 말고, 그보다 조금 낮게 잡으라고 문서는 권한다.[^gains]

이 계산에는 $k\_V$와 $k\_A$만 들어간다.[^srcfb] $k\_S$와 $k\_G$는 빠진다. LQR은 선형 모델용이라 부호 항과 상수 항은 피드포워드에 맡기는 것으로 보인다(추정). 그래서 $k\_A$를 잘못 재면 피드백 게인도 틀어진다.

### 7.1 함께 넣는 값

SysId 앱에서 함께 넣는 값은 다음과 같다.[^gains]

- Loop Type (루프 종류): 위치(position) 또는 속도(velocity). 위치 루프는 $k\_P$와 $k\_D$를, 속도 루프는 $k\_P$만 낸다.[^srcfb]
- Controller Period (제어 주기): 피드백 계산을 몇 초마다 하는지다. roboRIO (FRC 로봇의 주 제어기) 기본 루프는 0.02 s, 모터 제어기 안에서 도는 루프는 보통 0.001 s다.
- Measurement Delay (측정 지연): 모터 제어기는 엔코더 속도를 평균 내어 매끄럽게 만든다. 그 대가로 속도 정보가 늦게 들어온다. 늦은 정보에 큰 게인을 걸면 흔들린다. 그래서 SysId는 이 지연을 고려해 게인을 고친다.[^srcfb]
- Gain Settings Preset (게인 설정 묶음): Talon, SPARK MAX 같은 제품을 고르면 위 값 대부분이 채워진다.

평균 창을 직접 바꿨다면 지연을 다시 계산해 넣는다.[^gains]

$$
d = \frac{T\,(n - 1)}{2}
$$

여기서 $d$ (delay, 측정 지연, 디)는 넣을 지연, $T$ (sampling period, 측정 주기, 티)는 한 번 재는 간격, $n$ (window size, 평균 창 크기, 엔)은 평균에 쓰는 측정 개수다. 예를 들어 20 ms마다 재서 5개를 평균하면 $d = 20 \times 4 / 2 = 40$ ms다.

추천 게인은 출발점이다. 공식 문서도 이 값을 "educated guesses"(근거 있는 추정)라 부르고 더 다듬으라고 한다.[^gains]

## 8. 한계와 주의

공식 문서와 논문에 나온 주의점을 모으면 다음과 같다.

| 주의 | 왜 | 출처 |
|---|---|---|
| 구동계는 바퀴를 바닥에 대고 잰다 | 받침대 위에 띄우면 정확히 잴 수 없다. 바닥 마찰과 로봇 무게가 빠지기 때문으로 보인다(추정) | [^run] |
| 빈 공간 3 m (10 ft) 이상, 6 m (20 ft) 가까이 확보 | quasistatic은 천천히 빨라지느라 긴 거리가 든다 | [^run][^p449] |
| 루틴은 전압만 낸다 | 기구 한계(소프트·하드 리밋)는 사람이 따로 걸어야 한다 | [^run] |
| 로그 한 파일에 루틴 하나 | 모터를 바꿔 가며 돌리면서 로그를 안 꺼내면 분석이 실패한다 | [^run] |
| 명령 전압이 아니라 실제 전압을 쓴다 | 배터리 내부 저항 때문에 전압이 처진다(voltage sag) | [^p449] |
| 속도 문턱(velocity threshold)을 맞춘다 | 낮으면 출발 전 정지 마찰 구간이 섞이고, 높으면 쓸 점이 빠진다 | [^diag] |
| 무게에 비해 모터가 너무 세면 $k\_A$가 0에 가깝게 나온다 | 가속 몫이 잡음에 묻힌다. 그러면 피드백 게인도 부정확해 손으로 다듬어야 한다 | [^diag] |
| 엔코더 설치를 점검한다 | 축 중심 어긋남·자석 위치가 속도 잡음의 흔한 원인이다 | [^diag] |
| 기어비나 센서를 바꾸면 다시 잰다 | 계수가 기구 구성에 묶여 있다 | [^ctre] |

배터리 충전 상태에 대한 주의는 WPILib SysId 문서에서 확인하지 못했다. 다만 Team 449 논문은 전압 처짐 보정을 가장 중요한 주의점으로 꼽는다.[^p449]

## 9. 계보: SysId는 어디서 왔나

SysId가 갑자기 생긴 도구가 아님을 보려고 시간 순서로 그렸다. 날짜는 GitHub 커밋·PR 기록과 공식 문서로 확인한 것만 넣었다.

![SysId 계보. 2017-11 논문, 2018-04 frc-characterization, 2021-02 wpilibsuite/sysid(둘은 보관됨), 2023-10 allwpilib 안 sysid 폴더. 2022 시즌 설치본, 2024-01 SysIdRoutine](/assets/img/posts/sysid/sysid-lineage.svg "2017년 논문의 전압 식이 파이썬 도구와 C++ 도구를 거쳐 WPILib 본체로 이어짐")

- 2017-11: FRC Team 449 (The Blair Robot Project)가 논문 「FRC Drivetrain Characterization」을 낸다.[^p449] 논문은 구동계가 전압 식대로 거의 선형으로 움직임을 측정으로 보인다. quasistatic 시험도 이 논문이 지름길로 제안한다. 지금 WPILib의 피드포워드 설명 문서가 이 논문을 링크한다.[^dcff]
- 2018-04: 파이썬 도구 frc-characterization의 첫 커밋이 나온다.[^fc] 2020 년 문서에서는 「Robot Characterization Toolsuite」라는 이름으로 같은 전압 식을 쓴다.[^doc2020]
- 2021-02: wpilibsuite/sysid 저장소의 첫 커밋이 나온다.[^sysidrepo] README는 이것을 frc-characterization의 C++ 판으로 소개한다. frc-characterization 저장소는 이후 보관(archived) 상태가 된다. 그 README는 기능이 sysid로 옮겨졌다고 적는다.[^fc]
- 2022 시즌: WPILib 문서가 SysId를 설치 프로그램에 포함한다고 적는다. 예전 파이썬 도구는 더 지원하지 않는다고도 적는다.[^doc2022]
- 2023-10: SysId 소스가 allwpilib 저장소 안으로 들어간다(PR #5672).[^pr5672] 옛 sysid 저장소는 보관 상태가 되고 README에 옮겨 갔다고 적는다.[^sysidrepo]
- 2024-01: 로봇 코드 쪽 `SysIdRoutine`이 WPILib에 추가된다(PR #6033).[^pr6033]
- 지금: 2026 판 브랜치에서는 allwpilib의 sysid 폴더에 있다.[^tree2026] 차기 판을 개발하는 main 브랜치에서는 tools/sysid로 옮겨졌다.[^treemain]

## 10. 출처

번호는 본문의 각주 번호와 같다. 링크는 2026-12-21에 열어 확인했다.

[^intro]: WPILib, "Introduction to System Identification" — SysId 정의·두 부분 구성·모델 식·지원 기구·최소제곱 언급·설치본 포함. <https://docs.wpilib.org/en/stable/docs/software/advanced-controls/system-identification/introduction.html>
[^frcdocs]: WPILib 문서 첫 화면 "FIRST Robotics Competition Control System Documentation" — FRC 제어 시스템 공식 문서. <https://docs.wpilib.org/en/stable/index.html>
[^routine]: WPILib, "Creating an Identification Routine" — 시험 4종, 기본값 1 V/s·7 V·10 s, `SysIdRoutine` API, 기록 방식(WPILog·CTRE SignalLogger·REV URCL), 앞뒤 시험이 제자리로 돌려놓음. <https://docs.wpilib.org/en/stable/docs/software/advanced-controls/system-identification/creating-routine.html>
[^run]: WPILib, "Running the Identification Routine" — 바퀴를 바닥에, 공간 10~20 ft, 전압만 냄, 로그 한 파일에 루틴 하나, DataLogTool. <https://docs.wpilib.org/en/stable/docs/software/advanced-controls/system-identification/running-routine.html>
[^load]: WPILib, "Loading Data" — 로그 열기, Test State·Position·Velocity·Voltage 칸, Load. <https://docs.wpilib.org/en/stable/docs/software/advanced-controls/system-identification/loading-data.html>
[^diag]: WPILib, "Viewing Diagnostics" — R² 기준값, 속도 문턱, 잡음 원인, 가벼운 기구의 kA. <https://docs.wpilib.org/en/stable/docs/software/advanced-controls/system-identification/viewing-diagnostics.html>
[^gains]: WPILib, "Analyzing Data" — LQR로 P·PD 게인 계산, 허용 오차·허용 전압, 제어 주기, 측정 지연 식, 12 V 상한, "educated guesses". <https://docs.wpilib.org/en/stable/docs/software/advanced-controls/system-identification/analyzing-gains.html>
[^dcff]: WPILib, "Introduction to DC Motor Feedforward" — 전압 나눠 쓰기 식, kS·kV·kA의 물리 뜻, Team 449 논문 링크. <https://docs.wpilib.org/en/stable/docs/software/advanced-controls/introduction/introduction-to-feedforward.html>
[^ffwpilib]: WPILib, "Feedforward Control in WPILib" — 세 피드포워드 클래스와 계수 순서, 단위, setVoltage 권장. <https://docs.wpilib.org/en/stable/docs/software/advanced-controls/controllers/feedforward.html>
[^smffjd]: WPILib Java API 2026.2.2, `SimpleMotorFeedforward` — 생성자, `calculate(velocity)`, `calculate(velocity, acceleration)` deprecated. <https://github.wpilib.org/allwpilib/docs/release/java/edu/wpi/first/math/controller/SimpleMotorFeedforward.html>
[^armjd]: WPILib Java API, `ArmFeedforward` — 각도는 수평에서 잼. <https://github.wpilib.org/allwpilib/docs/release/java/edu/wpi/first/math/controller/ArmFeedforward.html>
[^pidjd]: WPILib Java API, `PIDController` — 생성자 (kp, ki, kd), `calculate(measurement, setpoint)`. <https://github.wpilib.org/allwpilib/docs/release/java/edu/wpi/first/math/controller/PIDController.html>
[^ss]: WPILib, "Introduction to State-Space Control" — LQR이 허용값을 Bryson's rule로 Q·R 행렬로 바꿈. <https://docs.wpilib.org/en/stable/docs/software/advanced-controls/state-space/state-space-intro.html>
[^srcff]: allwpilib 2026 브랜치 sysid 소스 `FeedforwardAnalysis.cpp` — 네 시험을 한 번에 OLS, 가속도를 종속 변수로, α·β·γ에서 kS·kV·kA 역산, 팔 offset. <https://github.com/wpilibsuite/allwpilib/blob/2026/sysid/src/main/native/cpp/analysis/FeedforwardAnalysis.cpp>
[^srcfb]: allwpilib 2026 브랜치 sysid 소스 `FeedbackAnalysis.cpp` — kV·kA로 LQR, 지연 보정, 속도 루프는 kP만. <https://github.com/wpilibsuite/allwpilib/blob/2026/sysid/src/main/native/cpp/analysis/FeedbackAnalysis.cpp>
[^ctre]: CTRE Phoenix 6, "SysId Integration" — SignalLogger 권장 이유, 기어비·센서 바꾸면 다시 잼. <https://v6.docs.ctr-electronics.com/en/stable/docs/api-reference/wpilib-integration/sysid-integration/index.html>
[^p449]: Noah Gleason, Eli Barnett, "FRC Drivetrain Characterization", FRC Team 449, 2017-11 — 선형 모델 검증, quasistatic 시험, 전압 처짐 주의. <https://www.chiefdelphi.com/uploads/default/original/3X/f/7/f79d24101e6f1487e76099774e4ba60683e86cda.pdf>
[^fc]: wpilibsuite/frc-characterization (보관됨) — 첫 커밋 2018-04-30, README의 sysid 이관 안내. <https://github.com/wpilibsuite/frc-characterization>
[^sysidrepo]: wpilibsuite/sysid (보관됨) — 첫 커밋 2021-02-10, README의 frc-characterization C++ 판 소개·allwpilib 이관 안내. <https://github.com/wpilibsuite/sysid>
[^doc2020]: WPILib 2020 문서, "Introduction to Robot Characterization" — 파이썬 도구 frc-characterization, 같은 전압 식, 팔·엘리베이터 중력 항. <https://docs.wpilib.org/en/2020/docs/software/wpilib-tools/robot-characterization/introduction.html>
[^doc2022]: WPILib 2022 문서, "Introduction to System Identification" — 설치본 포함, 예전 파이썬 도구 지원 끝. <https://docs.wpilib.org/en/2022/docs/software/pathplanning/system-identification/introduction.html>
[^pr5672]: allwpilib PR #5672 "[sysid] Add SysId" — 2023-10-01 병합. <https://github.com/wpilibsuite/allwpilib/pull/5672>
[^pr6033]: allwpilib PR #6033 "[wpilib] Add SysIdRoutine logging utility and command factory" — 2024-01-05 병합. <https://github.com/wpilibsuite/allwpilib/pull/6033>
[^tree2026]: allwpilib 2026 브랜치 sysid 폴더. <https://github.com/wpilibsuite/allwpilib/tree/2026/sysid>
[^treemain]: allwpilib main 브랜치 tools/sysid 폴더(2025-11 이동 커밋). <https://github.com/wpilibsuite/allwpilib/tree/main/tools/sysid>
