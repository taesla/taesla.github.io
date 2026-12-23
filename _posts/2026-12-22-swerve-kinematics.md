---
title: "스워브 ② 기구학: 몸통 속도와 바퀴 속도·조향각을 잇는 식"
date: 2026-12-22 09:20:00 +0900
categories: [Knowledge, Swerve]
tags: [스워브, 기구학, 오도메트리]
description: "바퀴 하나의 굴림 조건에서 출발해 스워브의 역기구학·순기구학·순간 회전 중심을 한 줄씩 유도하고, 역기구학 답을 바퀴에 보낼 때 생기는 세 문제를 본다."
math: true
tips: true
image: { path: /assets/img/covers/swerve-kinematics.png, alt: 네 바퀴가 회전 중심 하나를 둘러싸고 저마다 다른 쪽을 보는 스워브 로봇 }
---

| 항목 | 내용 |
|---|---|
| 답하는 질문 | 몸통을 원하는 속도로 움직이려면 네 바퀴를 각각 어느 방향으로 얼마나 빨리 굴려야 하나 |
| 출발점 | 바퀴는 옆으로 안 미끄러지고, 굴러간 만큼 돈다 |
| 역기구학 | 몸통 속도 $$(v_x, v_y, \omega)$$ → 바퀴마다 조향각 $$\delta_i$$와 회전 속도 $$\dot\varphi_i$$ |
| 순기구학 | 바퀴마다 잰 속력과 조향각 → 몸통 속도. 시간에 따라 쌓으면 오도메트리 |
| 조심할 것 | 같은 답이 둘이다. 바퀴 속도가 0이면 각이 없다. 느릴수록 각이 크게 돈다 |
| 시리즈 | 앞 글 [① 왜 스워브인가](/posts/swerve-drive-overview/) · 다음 글 [③ 동역학](/posts/swerve-dynamics/) |

## 1. 개요

스워브(swerve)는 바퀴마다 방향을 따로 돌릴 수 있게 만든 구동 방식이다. 바퀴 하나와 그 바퀴를 굴리는 구동 모터, 바퀴 방향을 돌리는 조향 모터를 한 덩어리로 묶은 것을 스워브 모듈이라 부른다. 모듈이 넷이면 정할 숫자가 여덟 개다. 바퀴마다 조향각 하나와 회전 속도 하나다. 그런데 명령은 몸통 속도 세 값(앞, 왼쪽, 회전)으로 온다.

이 글은 그 둘을 잇는 식을 바닥부터 한 줄씩 쌓는다. **결론부터 쓰면, 바퀴 속도는 몸통 속도에 회전 몫을 더한 화살표다. 그 화살표의 방향이 조향각이고 길이가 굴러가는 속력이다.**

**힘은 아직 따지지 않는다.** 기구학(kinematics, 키네마틱스)은 힘은 빼고 위치·속도 사이 관계만 다룬다. 바퀴 로봇의 기구학 모델링은 1987년 연구에서 이미 정리됐다[^muir]. 힘까지 따지는 동역학(dynamics)은 [③ 동역학 글](/posts/swerve-dynamics/)에서 다룬다.

**글 지도.** 절마다 답하는 질문이 하나씩이다.

| 절 | 답하는 질문 |
|---|---|
| 2 | 바퀴 하나는 어떤 속도를 낼 수 있나 |
| 3 | 몸통이 움직일 때 바퀴 접점은 어떤 속도로 움직이나 |
| 4 | 몸통 명령이 오면 바퀴마다 조향각과 회전 속도를 얼마로 줘야 하나 (역기구학) |
| 5 | 바퀴 엔코더 값만으로 몸통이 얼마나 빨리, 어디로 갔는지 어떻게 아나 (순기구학) |
| 6 | 같은 움직임을 한 점 둘레의 회전으로 보면 무엇이 보이나 |
| 7 | 역기구학 답을 바퀴에 그대로 보내면 무엇이 문제인가 |

**앞 글에서 가져오는 식.** [① 왜 스워브인가](/posts/swerve-drive-overview/)에서 보통 바퀴 로봇의 몸통에 "옆으로 안 미끄러짐" 조건을 걸었다. 그때 쓴 기호와 식을 이 글에서도 쓴다.

- **월드 좌표**: 바닥에 고정된 기준 좌표 X·Y다.
- $$\theta$$ (theta, 세타): 몸통이 X축에서 왼쪽으로 돈 각이다.
- $$\mathbf{p}$$ (피): 몸통 중심의 월드 위치다. 글자 위 점은 시간으로 미분했다는 뜻이다. 그래서 $$\dot{\mathbf{p}} = (\dot x, \dot y)$$ (피 닷)는 월드 좌표로 적은 몸통 속도다. 앞 글에서는 이 속도를 $$\mathbf{v}$$로 썼다. 이 글에서 $$\mathbf{v}$$는 몸통 좌표로 적은 속도에 쓴다(3절).
- $$\mathbf{f}$$ (front, 앞), $$\mathbf{l}$$ (left, 왼쪽): 몸통의 앞과 왼쪽을 가리키는 단위벡터, 곧 길이 1인 화살표다. 둘은 서로 수직이다.

$$\mathbf{f} = (\cos\theta,\ \sin\theta),\qquad \mathbf{l} = (-\sin\theta,\ \cos\theta)$$

몸통 속도는 앞 성분 $$a$$와 왼쪽 성분 $$b$$로 쪼갤 수 있다. 성분은 <span class="tip" tabindex="0">내적<span class="tip-body">dot product, 점곱. 성분끼리 곱해 더한 값이다. 단위벡터와의 내적은 그 방향으로 비친 그림자 길이다.</span></span>으로 구한다.

$$\dot{\mathbf{p}} = a\,\mathbf{f} + b\,\mathbf{l},\qquad a = \dot{\mathbf{p}}\cdot\mathbf{f},\quad b = \dot{\mathbf{p}}\cdot\mathbf{l}$$

옆으로 안 미끄러진다는 조건은 왼쪽 성분 $$b$$가 0이라는 식 하나다.

$$b = -\dot x\sin\theta + \dot y\cos\theta = 0$$

$$\mathbf{f}$$와 $$\mathbf{l}$$을 두 열로 세우면 회전 행렬(rotation matrix) $$R(\theta)$$ (알 세타)가 된다. 몸통 좌표로 적은 화살표를 월드 좌표로 바꾸는 행렬이다. 행과 열을 맞바꾼 전치(transpose) $$R(\theta)^\top$$ (알 세타 트랜스포즈)는 반대로 월드 좌표를 몸통 좌표로 바꾼다.

**예시 치수.** 숫자로 확인할 때는 아래 값을 쓴다. 모두 예시 모듈과 예시 몸통의 값이다. 다른 로봇이면 이 숫자만 바꾸면 된다.

| 항목 | 예시 값 |
|---|---|
| 모듈 수 | 4 (앞왼, 앞오, 뒤왼, 뒤오) |
| 모듈 위치 | 몸통 중심에서 앞·뒤로 0.20 m, 왼·오른쪽으로 0.14 m |
| 바퀴 반지름 | 0.0508 m |
| 구동 기어비 | 7.03125 (구동 모터 7.03 바퀴 = 바퀴 1 바퀴) |

## 2. 바퀴 하나의 굴림 조건: 옆으로 안 미끄러지고, 굴러간 만큼 돈다

이 절은 "바퀴 하나는 어떤 속도를 낼 수 있나"에 답한다. 바퀴 하나가 바닥에서 어떻게 움직이는지 식으로 쓴다. 이 답이 스워브의 본질이다. 3절부터의 바퀴 속도 계산과 [④ 조향과 구동의 짝](/posts/swerve-steer-drive-coupling/) 글에서 다루는 "조향이 도는 동안 엉뚱한 쪽으로 미는 문제"가 모두 이 절의 식 하나에서 나온다.

**결론부터.** 바퀴는 지금 향한 방향으로만 바닥을 민다. 스워브는 그 방향을 모터로 돌릴 수 있어서 어느 쪽으로든 간다. 대신 방향을 돌리는 동안에는 원하지 않는 쪽으로 민다.

**1절과 같은 조건을 바퀴 하나에 건다.** 1절의 조건은 몸통에 건 "옆으로 안 미끄러짐"이다. 이번에는 같은 조건을 바퀴 하나에 건다. 차이는 하나다. 바퀴 방향이 몸통에 고정되지 않고 조향각만큼 돌아 있다.

**그림으로 기호부터 정한다.** 아래 그림은 뒤의 두 조건이 바퀴의 어느 방향에 걸리는지 먼저 보려고 넣었다. 바퀴 하나를 위에서 본 그림이다.

![바퀴 하나를 위에서 본 그림. 몸통 앞 x축과 왼쪽 y축 위에 바퀴가 조향각 δ만큼 왼쪽으로 돌아 있다. 초록 화살표 e는 바퀴가 굴러가는 방향, 빨강 화살표 n은 그것을 왼쪽으로 90도 돌린 옆 방향이다. 검정 화살표인 접점 속도 u를 초록 방향으로 비춘 몫이 굴림 몫이고, 빨강 점선인 옆 몫은 0이어야 한다](/assets/img/posts/swerve/swerve-wheel-e-n.svg "접점 속도를 굴러가는 방향과 옆 방향으로 나누면, 옆 몫은 0이어야 한다")

- **초록 화살표 $$\mathbf{e}$$:** 바퀴가 굴러가는 방향이다.
- **빨강 화살표 $$\mathbf{n}$$:** 바퀴의 옆 방향이다.
- **검정 화살표 $$\mathbf{u}$$:** 접점 속도다. 이것을 초록 방향으로 비춘 몫이 아래 조건 2의 굴림 몫이다.
- **빨강 점선:** 접점 속도의 옆 몫이다. 조건 1에서 0이어야 하는 옆 미끄럼 몫이다.

그림의 기호는 다음과 같다.

- $$\delta_i$$ (delta i, 델타 아이): 바퀴 $$i$$의 조향각이다. 몸통 앞(x축)에서 왼쪽으로 돈 각이다.
- $$\mathbf{u}_i$$ (유 아이): 바퀴 $$i$$의 접점 속도다. 접점은 바퀴가 바닥에 닿은 점이다. 몸통 좌표($$x$$ 앞, $$y$$ 왼쪽)로 쓴다.
- $$\mathbf{e}$$, $$\mathbf{n}$$: 바퀴에 붙은 단위벡터(길이 1인 화살표) 둘이다. $$\mathbf{e}$$는 단위벡터에 흔히 쓰는 글자다. $$\mathbf{n}$$은 normal(수직)의 머리글자다.

**두 방향의 식.** $$\mathbf{e}$$·$$\mathbf{n}$$은 1절의 몸통 앞·왼쪽 단위벡터 $$\mathbf{f}$$·$$\mathbf{l}$$과 같은 역할이다. 몸통 각 $$\theta$$ 자리에 조향각 $$\delta$$가 들어간 것뿐이다.

$$\mathbf{e}(\delta) = (\cos\delta,\ \sin\delta)$$

$$\mathbf{n}(\delta) = (-\sin\delta,\ \cos\delta)$$

$$\mathbf{e}$$는 굴러가는 방향, $$\mathbf{n}$$은 옆 방향이다. 유도는 $$\mathbf{f}$$·$$\mathbf{l}$$과 같다. 길이 1인 화살표를 빗변으로 하는 직각삼각형에서 밑변이 $$\cos\delta$$, 높이가 $$\sin\delta$$라서 $$\mathbf{e}$$가 나온다. 이것을 왼쪽으로 90° 돌리면 $$\mathbf{n}$$이다. 그래서 1절에서 본 성질도 그대로다. $$\mathbf{e}\cdot\mathbf{e} = \mathbf{n}\cdot\mathbf{n} = 1$$, $$\mathbf{e}\cdot\mathbf{n} = 0$$이다. 곧 두 방향은 길이가 1이고 서로 수직이다.

**접점 속도를 두 성분으로 쪼갠다.** 쪼개는 이유는 바퀴가 지킬 두 조건이 이 두 방향에 하나씩 걸리기 때문이다. 1절에서 몸통 속도를 서로 수직인 앞·왼쪽으로 쪼갠 것과 같은 방법이다. 앞 성분은 $$\mathbf{u}_i\cdot\mathbf{e}$$, 옆 성분은 $$\mathbf{u}_i\cdot\mathbf{n}$$이다.

**조건 1. 옆으로 미끄러지지 않는다.** 옆 성분이 0이다.

$$\mathbf{u}_i \cdot \mathbf{n}(\delta_i) = 0$$

**조건 1은 가정이다.** 실제 바퀴도 조금은 옆으로 미끄러진다. 하지만 고무바퀴는 바닥을 붙잡는 힘이 커서 보통 주행에서는 옆 미끄럼이 작다. 바닥이 옆으로 받쳐 주는 힘이 마찰 한계 안에 있으면 바퀴가 옆으로 크게 밀리지 않기 때문이다. 마찰 한계는 바퀴가 바닥을 누르는 힘 $$N$$ (normal force, 수직 항력)에 마찰 계수 $$\mu$$ (mu, 뮤)를 곱한 $$\mu N$$이다. 이 한계는 [③ 동역학 글](/posts/swerve-dynamics/)의 <span class="tip" tabindex="0">마찰 원<span class="tip-body">바퀴 힘의 앞 몫과 옆 몫을 합친 크기가 마찰 한계를 넘으면 바퀴가 미끄러진다. 두 몫을 가로·세로 축에 놓으면 이 경계가 원이 된다.</span></span>에서 다시 본다. 옆 미끄럼이 실제로 얼마나 작은지 잰 값은 이 글에 없다. 그래서 0으로 놓고 식을 세운다. 미끄럼이 남기는 차이는 5절 순기구학에서 다시 나온다.

**조건 2. 굴러간 만큼 바퀴가 돈다.** 굴러가는 속도를 바퀴 회전으로 쓰는 조건이다. 먼저 기호를 정한다.

- $$\varphi_i$$ (phi, 파이 아이): 바퀴 $$i$$가 굴러 돈 각이다.
- $$r$$ (radius, 반지름): 바퀴 반지름이다.
- $$\dot\varphi_i$$ (파이 아이 닷): 그 각이 1초에 변하는 양이다. 곧 바퀴가 도는 각속도(rad/s, 라디안 매 초)다.

바퀴가 한 바퀴($$2\pi$$) 돌면 접점은 둘레 $$2\pi r$$만큼 간다. 그래서 굴러가는 속도는 $$r\dot\varphi_i$$다.

$$\mathbf{u}_i \cdot \mathbf{e}(\delta_i) = r\,\dot\varphi_i$$

**두 조건을 합치면 접점 속도가 통째로 정해진다.** 앞 성분이 $$r\dot\varphi_i$$, 옆 성분이 0 이기 때문이다. 결과는 이 절의 핵심 식이다.

$$\mathbf{u}_i = r\,\dot\varphi_i\,\mathbf{e}(\delta_i)$$

식의 뜻은 "접점 속도 = 굴러가는 속력 × 바퀴가 향한 방향"이다. 그림으로 보면 빨강 점선(옆 몫)이 0이 되어, 검정 화살표 $$\mathbf{u}$$가 초록 $$\mathbf{e}$$ 선 위에 놓인다.

<details class="deriv" markdown="1">
<summary>유도 과정 펼치기: 두 조건에서 \(\mathbf{u}_i = r\,\dot\varphi_i\,\mathbf{e}(\delta_i)\)가 나오는 과정</summary>

1절의 $$\dot{\mathbf{p}} = a\,\mathbf{f} + b\,\mathbf{l}$$과 같은 꼴로 쓴다. 앞 성분 $$a$$ 자리에 $$\mathbf{u}_i\cdot\mathbf{e}$$, 왼쪽 성분 $$b$$ 자리에 $$\mathbf{u}_i\cdot\mathbf{n}$$이 들어간다. 두 성분을 알면 접점 속도가 통째로 정해진다.

$$\mathbf{u}_i = (\mathbf{u}_i\cdot\mathbf{e})\,\mathbf{e} + (\mathbf{u}_i\cdot\mathbf{n})\,\mathbf{n}$$

여기에 조건 1(옆 성분 0)과 조건 2(앞 성분 $$r\dot\varphi_i$$)를 넣는다. 둘째 항이 사라지고 첫째 항만 남는다. 그것이 본문의 $$\mathbf{u}_i = r\,\dot\varphi_i\,\mathbf{e}(\delta_i)$$다.

</details>

**차동 구동과 스워브의 차이가 이 식에 있다.** <span class="tip" tabindex="0">차동 구동<span class="tip-body">differential drive. 몸통 양옆에 고정된 두 바퀴의 속도만 다르게 주어 방향을 트는 방식이다.</span></span>에서는 $$\delta_i$$가 고정이다. 그래서 $$\mathbf{u}_i$$는 한 직선 위에만 있을 수 있다. 1절에서 몸통 속도의 왼쪽 성분이 0이라 앞 방향 직선 위에만 있던 것과 같은 제약이다. 스워브에서는 $$\delta_i$$를 모터로 고를 수 있다. 숫자 두 개 $$(\delta_i, \dot\varphi_i)$$로 평면 벡터 $$\mathbf{u}_i$$를 아무거나 만든다. 이것이 "모든 방향으로 간다"의 정확한 뜻이다.

**대가도 같은 식에 보인다.** $$\mathbf{u}_i$$의 방향을 바꾸려면 $$\delta_i$$가 실제로 돌아야 한다. 조향이 도는 동안에도 바퀴는 조건 1대로 옆으로 미끄러지지 않는다. 그래서 바퀴는 원하는 방향이 아니라 지금 향한 방향 $$\mathbf{e}(\delta_i)$$로만 민다. 조향이 다 돌 때까지 바퀴는 엉뚱한 방향으로 미는 셈이다. 그 엉뚱한 몫이 얼마인지, 어떻게 줄이는지는 [④ 조향과 구동의 짝](/posts/swerve-steer-drive-coupling/) 글에서 다룬다.

**"엉뚱한 방향으로 민다"를 상상하지 않게 그림으로 본다.** 아래 그림은 조향이 도는 동안 바퀴가 실제로 어디를 미는지 시간에 따라 보여 준다.

![움직이는 그림 두 칸. (가) 위에서 본 바퀴 하나. 0.5초에 가고 싶은 방향이 앞에서 왼쪽으로 한 번에 바뀌지만, 바퀴가 실제로 미는 초록 화살표는 바퀴 앞면을 따라 천천히 돈다. 그래서 지나간 길이 회색 점선보다 앞으로 더 나간 뒤 둥글게 꺾인다. (나) 시간에 따른 각. 남색 점선 목표는 0도에서 90도로 계단처럼 바뀌고, 초록 지금 각은 붉은 바탕 1초 동안 비스듬히 따라잡는다](/assets/img/posts/swerve/swerve-steer-push-lag.mp4 "목표 방향은 한 번에 바뀌어도, 바퀴는 다 돌 때까지 지금 향한 쪽으로 간다 (예시 값)")

- **(가) 위에서 본 바퀴 하나.** 위쪽이 몸통 앞이다. 남색 점선 화살표는 가고 싶은 목표 방향이다. 초록 화살표는 바퀴가 실제로 미는 방향 $$\mathbf{e}(\delta)$$다. 초록 선은 접점이 지나간 길이다. 회색 점선은 조향이 순간에 돌았다면 갔을 길이다.
- **(나) 시간에 따른 각.** 같은 시간 동안의 목표 각(남색 점선)과 지금 각 $$\delta$$(초록)다. 목표는 0.5초에 0°에서 90°로 한 번에 바뀐다. 조향은 90°/s로만 돌아서 1초 뒤에야 목표를 따라잡는다. 붉은 바탕이 그 1초다.

**이 그림은 <span class="eqref" tabindex="0">2절 식<span class="eqref-tip">2절 굴림 조건: 바퀴 속도는 바퀴가 보는 방향으로만<br>$$\mathbf{u}_i = r\,\dot\varphi_i\,\mathbf{e}(\delta_i),\ \ \mathbf{e}(\delta) = (\cos\delta,\ \sin\delta)$$</span></span>을 시간에 따라 푼 것이다.** 식 $$\mathbf{u}_i = r\,\dot\varphi_i\,\mathbf{e}(\delta_i)$$에는 목표 각이 없고 지금 각 $$\delta_i$$만 있다. 그래서 초록 화살표는 늘 바퀴 앞면 쪽을 가리킨다. 조향이 45°까지 돈 순간(t = 1.0 s)에는 0.3 m/s 중 목표 쪽 몫이 $$0.3\cos 45^\circ = 0.21$$ m/s다. 목표와 다른 쪽 몫도 0.21 m/s다. 그 결과 접점은 회색 점선보다 앞으로 더 나간 뒤 둥글게 꺾인다. 속력 0.3 m/s와 조향 속도 90°/s는 설명용 예시 값이고 측정값이 아니다.

## 3. 강체 속도장: 바퀴 속도 = 몸통 속도 + 회전 몫

2절은 바퀴 하나만 봤다. 이제 네 바퀴가 한 몸통에 붙어 있다는 사실을 넣는다. 이 절은 "몸통이 움직일 때 바퀴 접점은 어떤 속도로 움직이나"에 답한다. <span class="eqref" tabindex="0">2절 식<span class="eqref-tip">2절 굴림 조건: 바퀴 속도는 바퀴가 보는 방향으로만<br>$$\mathbf{u}_i = r\,\dot\varphi_i\,\mathbf{e}(\delta_i),\ \ \mathbf{e}(\delta) = (\cos\delta,\ \sin\delta)$$</span></span>에 넣을 접점 속도 $$\mathbf{u}_i$$를 몸통 움직임으로 쓰려고 이 답이 필요하다.

**결론: 바퀴 속도는 몸통 속도에 "회전 때문에 생기는 몫"을 더한 것이다.** 몸통이 휘지 않는 덩어리, 곧 강체(rigid body)라서 그렇다. 몸통 위 모든 점의 속도는 "몸통 중심 속도 + 회전 몫"으로 정해진다. 몸통 위 점마다 속도가 얼마인지 나타낸 분포를 속도장(velocity field)이라 부른다. 이 절은 그 한 줄을 식으로 끌어낸다.

**좌표가 두 개 필요하다.** 바닥에 고정된 월드 좌표와, 몸통에 붙어 같이 도는 몸통 좌표다. 바퀴 위치는 몸통 좌표로 보면 늘 같은 숫자다. 월드 좌표로 보면 몸통이 돌 때마다 바뀐다. 바퀴 배치와 몸통 속도 명령은 몸통 좌표로 쓰는 게 간단하다. 로봇이 바닥의 어디에 있는지는 월드 좌표로만 말할 수 있다. 그래서 두 좌표를 다 두고 둘을 잇는 식을 세운다.

아래 그림은 두 좌표와, 바퀴 위치를 두 좌표로 잇는 화살표를 한 장에 보려고 넣었다.

![(가) 월드 원점에서 몸통 중심까지 p에, 중심에서 바퀴까지 R(θ)r을 더하면 바퀴 위치 p_i다. (나) 바퀴에서 몸통 속도 v에, 중심과 바퀴를 잇는 선에 수직인 회전 몫 ωSr을 더하면 바퀴 속도 u_i다.](/assets/img/posts/swerve/swerve-frames-rigid.svg "바퀴 위치도 바퀴 속도도 화살표 두 개를 더한 것이다 (예시 값)")

- **검정 화살표 $$\mathbf{p}$$:** 월드 원점에서 몸통 중심까지다. 몸통은 $$\theta$$만큼 돌아 있다.
- **주황 화살표 $$R(\theta)\,\mathbf{r}_i$$:** 몸통 중심에서 바퀴까지다.
- **빨간 점선 $$\mathbf{p}_i$$:** 월드 원점에서 바퀴까지다. 검정 화살표 끝에 주황 화살표를 이어 붙인 것이다.
- **(나)의 바퀴 위 세 화살표:** 파랑이 몸통 속도다. 주황이 회전 때문에 생기는 몫이고, 중심에서 바퀴로 그은 선에 수직이다. 빨강이 둘을 더한 바퀴 속도다. 이 세 화살표를 식으로 쓴 것이 아래 핵심 식이다.

**기호.** 그림과 식에 쓰는 기호는 다음과 같다.

- $$\mathbf{p}$$: 몸통 중심의 월드 위치다. $$\theta$$는 몸통 각이다.
- $$\mathbf{r}_i = (x_i, y_i)$$: 바퀴 $$i$$의 몸통 좌표 위치다. $$x$$는 앞, $$y$$는 왼쪽이다. 굵은 글자 $$\mathbf{r}_i$$는 위치 화살표이고, 2절의 바퀴 반지름 $$r$$과는 다른 기호다.
- $$R(\theta)$$: 1절의 회전 행렬이다. 몸통 좌표로 적은 화살표를 $$\theta$$만큼 돌려 월드 좌표로 바꾼다.
- $$\mathbf{v} = (v_x, v_y)$$: 몸통 속도를 몸통 좌표로 적은 값이다. $$v_x$$가 앞, $$v_y$$가 왼쪽 속도다.
- $$\omega$$ (omega, 오메가): 몸통 회전 속도다. 몸통 각이 1초에 변하는 양 $$\dot\theta$$와 같다.
- $$S$$: 벡터를 왼쪽으로 90° 돌리는 행렬이다. 예를 들어 $$S$$에 $$(1, 0)$$을 곱하면 $$(0, 1)$$이 된다.

$$S = \begin{bmatrix}0 & -1\\ 1 & 0\end{bmatrix}$$

**핵심 식.** 바퀴 $$i$$ 접점 속도 $$\mathbf{u}_i$$ (몸통 좌표)는 몸통 속도와 회전 몫의 합이다.

$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i$$

그림 (나)의 바퀴 위 화살표 셋이 이 식이다. 파랑이 몸통 속도 $$\mathbf{v}$$, 주황이 회전 몫 $$\omega S\mathbf{r}_i$$, 빨강이 둘을 더한 $$\mathbf{u}_i$$다.

<details class="deriv" markdown="1">
<summary>유도 과정 펼치기: 바퀴 위치를 미분해 \(\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i\) 얻기</summary>

**① 바퀴 위치.** 그림의 빨간 점선 $$\mathbf{p}_i$$는 검정 화살표 $$\mathbf{p}$$ 끝에 주황 화살표 $$R(\theta)\,\mathbf{r}_i$$를 이어 붙인 것이다. 아래 첫 식은 이 그림을 그대로 옮긴 것이다. $$R(\theta)$$의 첫 열 $$(\cos\theta, \sin\theta)$$는 몸통 x축이 월드에서 가리키는 방향(1절의 $$\mathbf{f}$$)이다. 둘째 열은 몸통 y축(1절의 $$\mathbf{l}$$)이다.

$$\mathbf{p}_i = \mathbf{p} + R(\theta)\,\mathbf{r}_i$$

$$R(\theta) = \begin{bmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{bmatrix}$$

**② 시간으로 미분한다.** 바퀴 위치를 바퀴 속도로 바꾸려는 것이다. $$\mathbf{r}_i$$는 몸통에 붙어 있어 상수다. 그래서 둘째 항에서는 미분이 $$R$$에만 걸린다.

$$\dot{\mathbf{p}}_i = \dot{\mathbf{p}} + \dot R\,\mathbf{r}_i$$

**③ $$\dot R$$을 직접 구한다.** 칸마다 $$\theta$$로 미분하고, $$\theta$$가 시간에 따라 변하므로 $$\dot\theta$$를 곱한다. 이 규칙이 <span class="tip" tabindex="0">chain rule<span class="tip-body">겉 함수를 속 변수로 미분한 값에 속 변수의 시간 미분을 곱하는 규칙이다.</span></span>(연쇄 법칙)이다.

$$\dot R = \dot\theta\begin{bmatrix}-\sin\theta & -\cos\theta\\ \cos\theta & -\sin\theta\end{bmatrix}$$

**④ $$S$$로 묶는다.** 위 행렬은 $$R$$에 90° 회전 행렬 $$S$$를 곱한 것과 같다. $$S$$로 묶는 이유는, 회전 때문에 생기는 속도가 "중심-바퀴 선을 90° 돌린 방향"이라는 것이 식에 바로 드러나기 때문이다.

$$R\,S = \begin{bmatrix}-\sin\theta & -\cos\theta\\ \cos\theta & -\sin\theta\end{bmatrix}$$

$$\dot R = \dot\theta\,R\,S$$

②에 대입한다.

$$\dot{\mathbf{p}}_i = \dot{\mathbf{p}} + \dot\theta\,R\,S\,\mathbf{r}_i$$

**⑤ 몸통 좌표로 바꾼다.** 바퀴는 몸통에 붙어 있으니 몸통 좌표로 보는 게 편하다. 그래서 양변에 $$R^\top$$를 곱한다. $$R^\top$$는 1절에서 본 $$R$$의 전치다. 곧 월드 속도를 몸통 앞 성분·왼쪽 성분으로 바꾸는 계산이다. $$R$$의 두 열은 1절의 $$\mathbf{f}$$·$$\mathbf{l}$$처럼 길이 1이고 서로 수직이다. 그래서 $$R^\top R = I$$다. $$I$$는 <span class="tip" tabindex="0">단위 행렬<span class="tip-body">대각선이 1이고 나머지가 0인 행렬이다. 어떤 벡터에 곱해도 그 벡터를 그대로 둔다.</span></span>(identity matrix)이다. 그래서 오른쪽의 $$R^\top R\,S$$는 $$S$$만 남는다.

$$R^\top\dot{\mathbf{p}}_i = R^\top\dot{\mathbf{p}} + \dot\theta\,S\,\mathbf{r}_i$$

**⑥ 이름을 붙인다.** 몸통 좌표 속도를 $$\mathbf{v} = R^\top\dot{\mathbf{p}} = (v_x, v_y)$$, 회전 속도를 $$\omega = \dot\theta$$라 한다. 바퀴 접점 속도의 몸통 좌표 값이 $$\mathbf{u}_i = R^\top\dot{\mathbf{p}}_i$$다. 그러면 본문의 핵심 식 $$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i$$가 된다.

</details>

**성분으로 쓰면 스워브 기구학의 핵심 두 줄이 된다.** 코드로 옮길 때 쓰는 꼴이 이것이다. $$S\,\mathbf{r}_i$$를 풀어 쓰면 다음과 같다.

$$S\,\mathbf{r}_i = (-y_i,\ x_i)$$

$$u_{ix}$$는 바퀴 $$i$$ 접점 속도 $$\mathbf{u}_i$$의 몸통 앞($$x$$) 성분이다. $$u_{iy}$$는 왼쪽($$y$$) 성분이다.

$$u_{ix} = v_x - \omega\,y_i$$

$$u_{iy} = v_y + \omega\,x_i$$

**회전 몫은 중심-바퀴 선에 수직이고, 크기는 $$\omega$$ 곱하기 거리다.** 회전 몫 $$\omega S\mathbf{r}_i$$는 중심에서 바퀴까지 선 $$\mathbf{r}_i$$를 $$S$$로 90° 돌리고 $$\omega$$를 곱한 것이다. 그래서 그 선에 수직이다. $$S$$는 돌리기만 하고 길이는 바꾸지 않는다. $$S\,\mathbf{r}_i = (-y_i,\ x_i)$$의 길이가 $$\mathbf{r}_i$$와 같기 때문이다. 그래서 크기는 $$\omega$$ 곱하기 거리다. 이 절 그림에서 바퀴 위 주황 화살표가 이 몫이다.

## 4. 역기구학: 몸통 명령 → 바퀴 조향각·회전 속도

이 절은 "몸통 명령 $$(v_x, v_y, \omega)$$가 오면 바퀴마다 조향각과 회전 속도를 얼마로 줘야 하나"에 답한다. 이 계산이 역기구학(inverse kinematics)이다. 바퀴 값에서 몸통 속도를 구하는 순기구학(forward kinematics, 5절)과 방향이 반대라서 '역'이 붙는다.

**앞 절과 잇기.** <span class="eqref" tabindex="0">3절 식<span class="eqref-tip">3절 강체 속도장: 몸통 좌표로 본 바퀴 i의 속도<br>$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i \;\Rightarrow\; u_{ix} = v_x - \omega\,y_i,\ \ u_{iy} = v_y + \omega\,x_i$$</span></span>은 몸통 명령에서 바퀴 접점 속도 $$(u_{ix}, u_{iy})$$를 준다. 남은 일은 이 화살표를 2절의 두 숫자로 바꾸는 것이다. 곧 조향각 $$\delta_i$$와 바퀴 회전 속도 $$\dot\varphi_i$$다. <span class="eqref" tabindex="0">2절 식<span class="eqref-tip">2절 굴림 조건: 바퀴 속도는 바퀴가 보는 방향으로만<br>$$\mathbf{u}_i = r\,\dot\varphi_i\,\mathbf{e}(\delta_i),\ \ \mathbf{e}(\delta) = (\cos\delta,\ \sin\delta)$$</span></span> $$\mathbf{u}_i = r\dot\varphi_i\,\mathbf{e}(\delta_i)$$에서 화살표의 길이가 굴러가는 속력이고, 방향이 조향각이다.

**결론: 화살표의 길이와 방향을 읽는다.** 바퀴 속력을 $$s_i = r\dot\varphi_i$$로 쓴다. 길이가 $$s_i$$, 방향이 $$\delta_i$$, 속력을 반지름으로 나눈 값이 $$\dot\varphi_i$$다.

$$s_i = \sqrt{u_{ix}^2 + u_{iy}^2}$$

$$\delta_i = \operatorname{atan2}(u_{iy},\ u_{ix})$$

$$\dot\varphi_i = s_i / r$$

$$\operatorname{atan2}$$ (arctangent 2, 아크탄젠트 투)는 점 $$(x, y)$$가 $$x$$축에서 왼쪽으로 돈 각을 $$-180^\circ \sim 180^\circ$$로 돌려주는 함수다. $$x$$·$$y$$의 부호를 둘 다 봐서 사분면을 가린다.

<details class="deriv" markdown="1">
<summary>유도 과정 펼치기: 속력과 조향각을 따로 구하기, tan 대신 atan2를 쓰는 이유</summary>

<span class="eqref" tabindex="0">2절 식<span class="eqref-tip">2절 굴림 조건: 바퀴 속도는 바퀴가 보는 방향으로만<br>$$\mathbf{u}_i = r\,\dot\varphi_i\,\mathbf{e}(\delta_i),\ \ \mathbf{e}(\delta) = (\cos\delta,\ \sin\delta)$$</span></span>을 성분으로 풀면 이렇다.

$$u_{ix} = s_i\cos\delta_i,\qquad u_{iy} = s_i\sin\delta_i$$

모르는 값 $$s_i$$와 $$\delta_i$$를 하나씩 따로 구하려고 한쪽씩 지운다. 두 식을 제곱해 더하면 $$\cos^2 + \sin^2 = 1$$이라 $$\delta_i$$가 사라진다. 나누면 $$s_i$$가 사라진다.

$$u_{ix}^2 + u_{iy}^2 = s_i^2,\qquad \frac{u_{iy}}{u_{ix}} = \tan\delta_i$$

$$\tan$$ 만으로는 앞쪽(오른쪽 위)과 뒤쪽(왼쪽 아래)을 구별 못 한다. 점 $$(x, y)$$와 $$(-x, -y)$$는 $$y/x$$가 같기 때문이다. 그래서 $$x$$·$$y$$의 부호를 둘 다 보는 $$\operatorname{atan2}$$로 각을 고른다.

</details>

**네 바퀴를 한 번에 쓰면 행렬 하나다.** <span class="eqref" tabindex="0">3절 식<span class="eqref-tip">3절 강체 속도장: 몸통 좌표로 본 바퀴 i의 속도<br>$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i \;\Rightarrow\; u_{ix} = v_x - \omega\,y_i,\ \ u_{iy} = v_y + \omega\,x_i$$</span></span>의 성분 두 줄을 네 바퀴에 대해 쌓은 것이다. 이 행렬 $$A$$가 뒤 절에서 계속 나온다.

$$\begin{bmatrix}u_{1x}\\u_{1y}\\ \vdots\\u_{4x}\\u_{4y}\end{bmatrix} = A\begin{bmatrix}v_x\\v_y\\ \omega\end{bmatrix}$$

$$A = \begin{bmatrix}1 & 0 & -y_1\\ 0 & 1 & x_1\\ \vdots & \vdots & \vdots\\ 1 & 0 & -y_4\\ 0 & 1 & x_4\end{bmatrix}$$

**공개 라이브러리도 같은 단계를 거친다.** 학생 로봇 대회에서 쓰는 공개 라이브러리 WPILib의 스워브 기구학에도 $$\operatorname{atan2}$$로 바퀴 각을 구하는 단계가 있다[^wpilib]. 여기에 딸린 뒤집기 처리는 7절에서 본다.

**숫자로 확인한다: 앞으로 0.3 m/s 가면서 왼쪽으로 0.8 rad/s 돈다.** 바퀴 위치는 1절 표의 예시 치수다. 명령도 예시 값이다. 아래 그림은 이 명령 하나에 네 바퀴가 각각 어느 쪽으로 얼마나 빨리 굴러야 하는지 보려고 넣었다.

![위에서 본 로봇 두 칸. (가) 바퀴마다 파랑 몸통 속도 끝에 주황 회전 몫을 이어 빨강 바퀴 속도를 만든다. 앞왼 0.247 m/s 40.4도, 앞오 0.442 m/s 21.2도, 뒤왼 0.247 m/s −40.4도, 뒤오 0.442 m/s −21.2도. (나) 같은 명령을 몸통 왼쪽 0.375 m의 순간 회전 중심으로 본 것. 빨강 바퀴 속도가 모두 중심과 바퀴를 잇는 점선에 수직이다](/assets/img/posts/swerve/swerve-velocity-field.svg "바퀴마다 몸통 속도에 회전 몫을 더하면, 방향도 빠르기도 서로 달라진다 (예시 값)")

- **(가) 바퀴 속도 = 몸통 속도 + 회전 몫.** <span class="eqref" tabindex="0">3절 식<span class="eqref-tip">3절 강체 속도장: 몸통 좌표로 본 바퀴 i의 속도<br>$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i \;\Rightarrow\; u_{ix} = v_x - \omega\,y_i,\ \ u_{iy} = v_y + \omega\,x_i$$</span></span> $$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i$$ 그대로다. 바퀴마다 몸통 속도 $$\mathbf{v}$$(파랑)에 회전 몫 $$\omega S\mathbf{r}_i$$(주황)를 더해 바퀴 속도 $$\mathbf{u}_i$$(빨강)를 만든다. 바퀴마다 적힌 속력·각이 아래 표의 $$s$$·$$\delta$$ 칸이다.
- **(나) 같은 명령을 회전 중심으로 보기.** 같은 명령을 <span class="tip" tabindex="0">순간 회전 중심<span class="tip-body">그 순간 속도가 0인 점이다. 몸통은 이 점을 축으로 도는 것처럼 움직인다. 6절에서 유도한다.</span></span>(instantaneous center of rotation, ICR)으로 본 것이다. 이 예에서는 몸통 왼쪽 0.375 m에 있다. 바퀴 방향이 모두 중심에서 바퀴로 그은 선에 수직이다.

| 바퀴 | $$u_x$$ (m/s) | $$u_y$$ (m/s) | $$s$$ (m/s) | $$\delta$$ |
|---|---|---|---|---|
| 앞왼 $$(0.20, 0.14)$$ | $$0.3 - 0.8 \times 0.14 = 0.188$$ | $$0.8 \times 0.20 = 0.160$$ | 0.247 | 40.4° |
| 앞오 $$(0.20, -0.14)$$ | $$0.3 + 0.8 \times 0.14 = 0.412$$ | 0.160 | 0.442 | 21.2° |
| 뒤왼 $$(-0.20, 0.14)$$ | 0.188 | $$-0.160$$ | 0.247 | $$-40.4$$° |
| 뒤오 $$(-0.20, -0.14)$$ | 0.412 | $$-0.160$$ | 0.442 | $$-21.2$$° |

**표 읽는 법.** $$u_x$$·$$u_y$$ 칸은 <span class="eqref" tabindex="0">3절 식<span class="eqref-tip">3절 강체 속도장: 몸통 좌표로 본 바퀴 i의 속도<br>$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i \;\Rightarrow\; u_{ix} = v_x - \omega\,y_i,\ \ u_{iy} = v_y + \omega\,x_i$$</span></span>의 성분 $$u_{ix} = v_x - \omega y_i$$, $$u_{iy} = v_y + \omega x_i$$에 $$v_x = 0.3$$, $$v_y = 0$$, $$\omega = 0.8$$과 바퀴 위치를 넣은 값이다. $$s$$·$$\delta$$ 칸은 위의 $$s_i = \sqrt{u_{ix}^2 + u_{iy}^2}$$와 $$\delta_i = \operatorname{atan2}(u_{iy},\ u_{ix})$$로 바꾼 값이다.

**바깥쪽 바퀴가 더 빠르고, 덜 꺾인다.** 왼쪽으로 도는 중이라 오른쪽 바퀴가 바깥쪽이다. 표에서 오른쪽 바퀴는 0.442 m/s·21.2°이고, 왼쪽 바퀴는 0.247 m/s·40.4°다. 바깥쪽 바퀴는 회전 중심에서 더 멀어서 빠르다. 바퀴 속력이 $$\omega$$ 곱하기 회전 중심까지 거리라는 것은 6절에서 유도한다. 자동차가 도는 모습과 같다.

**직접 움직여 본다.** 아래 로봇은 이 절의 식으로 네 바퀴의 각도와 속도를 계산해서 굴러간다. 바퀴 위치도 1절 표의 예시 치수 그대로다. 처음 값이 위 표의 명령이라서, 로봇 옆 표의 각도와 속도가 위 표의 $$\delta$$·$$s$$와 같다. 바퀴를 90° 넘게 돌려야 하는 명령을 주면 바퀴가 덜 돌고 거꾸로 굴러서 속도가 음수로 나온다. 까닭은 7절에서 본다.

<div class="lab"></div>

## 5. 순기구학과 오도메트리: 바퀴 값으로 몸통 속도·위치 구하기

이 절은 "바퀴 엔코더 값만으로 몸통이 얼마나 빨리, 어디로 갔는지 어떻게 아나"에 답한다. 로봇이 자기 위치를 쌓아 가는 기본 계산이라 필요하다. 결론부터 쓰면 몸통 속도는 네 바퀴 속도 성분을 더해 나누는 식 세 줄로 나온다. 이 속도를 시간에 따라 쌓으면 위치가 된다. 그리고 설정에 넣은 치수가 틀리면 이 계산이 어긋난다. 그중 어떤 오차는 오도메트리만 봐서는 보이지 않는다.

### 5.1 네 바퀴 값에서 몸통 속도로

**방향을 거꾸로 푼다.** 4절은 몸통 속도에서 바퀴 값을 구했다. 이번엔 거꾸로 바퀴 값에서 몸통 속도를 구한다. 이 계산이 순기구학이다. 그 속도를 시간에 따라 쌓아 로봇 위치를 추정하는 것이 오도메트리(odometry)다.

**재는 값은 바퀴마다 두 개다.** 바퀴마다 <span class="tip" tabindex="0">엔코더<span class="tip-body">encoder. 도는 축의 각도를 숫자로 바꾸는 센서다.</span></span>로 $$(s_i, \delta_i)$$를 읽는다. 예시 모듈에서는 바퀴 속력 $$s_i$$를 구동 모터 안 엔코더로 읽는다. 바퀴 방향 $$\delta_i$$는 켜자마자 각을 아는 조향 절대 엔코더로 읽는다. 엔코더의 종류는 [엔코더 글](/posts/encoder-types/)에 정리했다. 이 두 값을 알면 바퀴 속도 $$\mathbf{u}_i$$의 두 성분을 안다.

$$u_{ix} = s_i\cos\delta_i,\quad u_{iy} = s_i\sin\delta_i$$

**식이 모르는 값보다 많다.** 이 값으로 <span class="eqref" tabindex="0">4절 식<span class="eqref-tip">4절 역기구학(네 바퀴를 한 번에)<br>$$\begin{bmatrix}u_{1x}\\ \vdots\\ u_{4y}\end{bmatrix} = A\begin{bmatrix}v_x\\ v_y\\ \omega\end{bmatrix},\ A = \begin{bmatrix}1 & 0 & -y_1\\ 0 & 1 & x_1\\ \vdots & \vdots & \vdots\end{bmatrix}$$</span></span>을 거꾸로 풀어 몸통 속도를 구한다. <span class="eqref" tabindex="0">4절 식<span class="eqref-tip">4절 역기구학(네 바퀴를 한 번에)<br>$$\begin{bmatrix}u_{1x}\\ \vdots\\ u_{4y}\end{bmatrix} = A\begin{bmatrix}v_x\\ v_y\\ \omega\end{bmatrix},\ A = \begin{bmatrix}1 & 0 & -y_1\\ 0 & 1 & x_1\\ \vdots & \vdots & \vdots\end{bmatrix}$$</span></span>은 네 바퀴 속도 성분 8개를 행렬 $$A$$와 몸통 속도 $$(v_x, v_y, \omega)$$의 곱으로 쓴 것이다. 식은 바퀴 4개마다 두 줄씩 8개다. 모르는 값은 $$(v_x, v_y, \omega)$$ 3개다. 바퀴가 조금씩 미끄러지면 8개가 딱 맞지 않는다. 엔코더 값을 바퀴 속도로 바꿀 때 2절의 두 조건을 가정했기 때문이다. 조건 1은 옆으로 안 미끄러짐이다. 조건 2는 굴러간 만큼 돎이다.

**그래서 최소제곱으로 고른다.** 식이 모르는 값보다 많을 때 쓰는 표준 방법이 최소제곱(least squares)이다. 식마다 틀린 정도를 제곱해 더한다. 그 합이 가장 작아지는 답을 고른다. 제곱을 쓰는 이유는 두 가지다. 크게 틀린 바퀴에 더 큰 벌점을 준다. 미분이 쉬워 답이 식 하나로 나온다.

아래 식의 기호는 이렇다. $$\mathbf{q}$$는 모르는 몸통 속도 세 값이다. $$\mathbf{u}$$는 엔코더로 읽은 바퀴 속도 성분 8개($$u_{1x}, u_{1y}, \dots, u_{4y}$$)를 세로로 쌓은 벡터다. <span class="eqref" tabindex="0">4절 행렬 식<span class="eqref-tip">4절 역기구학(네 바퀴를 한 번에)<br>$$\begin{bmatrix}u_{1x}\\ \vdots\\ u_{4y}\end{bmatrix} = A\begin{bmatrix}v_x\\ v_y\\ \omega\end{bmatrix},\ A = \begin{bmatrix}1 & 0 & -y_1\\ 0 & 1 & x_1\\ \vdots & \vdots & \vdots\end{bmatrix}$$</span></span> 왼쪽과 같은 모양이다. $$\lVert\cdot\rVert^2$$은 벡터 성분 제곱의 합이다. $$\min_{\mathbf{q}}$$는 그 합을 가장 작게 하는 $$\mathbf{q}$$를 찾는다는 뜻이다.

$$\min_{\mathbf{q}}\ \lVert A\mathbf{q} - \mathbf{u}\rVert^2,\quad \mathbf{q} = (v_x, v_y, \omega)$$

**답은 네 바퀴의 평균 꼴이다.** 이 문제를 풀면 아래 세 줄이 나온다. 글자 위 모자($$\hat{\ }$$)는 잰 값으로 계산한 추정값이라는 뜻이다. $$\sum$$ (sigma, 시그마)는 네 바퀴 값을 모두 더한다는 기호다. $$l_x$$는 모듈이 중심에서 앞뒤로 떨어진 거리다. $$l_y$$는 좌우로 떨어진 거리다. 예시 치수로는 $$l_x = 0.20$$ m, $$l_y = 0.14$$ m다. 앞 속도와 옆 속도는 네 바퀴 성분의 평균이다. 회전 속도는 바퀴마다 위치와 속도로 만든 회전 몫 $$x_i u_{iy} - y_i u_{ix}$$를 더해 나눈 값이다. 모듈이 앞뒤·좌우로 대칭이라 세 값이 서로 얽히지 않고 따로 풀린다.

$$\hat v_x = \tfrac{1}{4}\textstyle\sum_i u_{ix}$$

$$\hat v_y = \tfrac{1}{4}\textstyle\sum_i u_{iy}$$

$$\hat\omega = \dfrac{\sum_i (x_i u_{iy} - y_i u_{ix})}{4(l_x^2 + l_y^2)}$$

<details class="deriv" markdown="1">
<summary>유도 과정 펼치기: 최소제곱의 답이 이 세 줄이 되는 이유</summary>

합이 가장 작은 곳에서는 기울기가 0이다. 그래서 $$\mathbf{q}$$로 미분해서 0으로 둔다. 제곱합 $$\lVert A\mathbf{q} - \mathbf{u}\rVert^2$$를 $$\mathbf{q}$$로 미분하면 $$2A^\top(A\mathbf{q} - \mathbf{u})$$다. 이것을 0으로 두면 정규 방정식(normal equation)이 나온다.

$$A^\top A\,\hat{\mathbf{q}} = A^\top\mathbf{u}$$

$$A$$는 바퀴마다 두 줄씩 쌓은 행렬이다. 그래서 $$A^\top A$$는 바퀴마다 두 줄이 보태는 몫을 모두 더한 것과 같다. <span class="eqref" tabindex="0">4절 식<span class="eqref-tip">4절 역기구학(네 바퀴를 한 번에)<br>$$\begin{bmatrix}u_{1x}\\ \vdots\\ u_{4y}\end{bmatrix} = A\begin{bmatrix}v_x\\ v_y\\ \omega\end{bmatrix},\ A = \begin{bmatrix}1 & 0 & -y_1\\ 0 & 1 & x_1\\ \vdots & \vdots & \vdots\end{bmatrix}$$</span></span>의 $$A$$에서 바퀴 $$i$$의 두 줄은 $$(1,\ 0,\ -y_i)$$와 $$(0,\ 1,\ x_i)$$다. 줄 하나를 세로로 세운 열에 그 줄 자신을 곱하면 3×3 행렬이 하나 나온다. 두 줄에서 나온 행렬 둘을 더한 것이 바퀴 하나의 몫이다. 결과는 이렇다.

$$\begin{bmatrix}1 & 0 & -y_i\\ 0 & 1 & x_i\\ -y_i & x_i & x_i^2 + y_i^2\end{bmatrix}$$

모듈은 1절 표처럼 앞뒤로 $$l_x$$, 좌우로 $$l_y$$씩 대칭으로 놓여 있다. 그러면 $$\sum x_i = 0$$, $$\sum y_i = 0$$이다. 그래서 네 바퀴 몫을 더하면 대각선 밖 칸(off-diagonal)이 모두 0이 된다.

$$A^\top A = \begin{bmatrix}4 & 0 & 0\\ 0 & 4 & 0\\ 0 & 0 & 4(l_x^2 + l_y^2)\end{bmatrix}$$

정규 방정식 오른쪽 $$A^\top\mathbf{u}$$도 같은 방법으로 계산한다. 바퀴 $$i$$의 두 줄이 보태는 몫은 $$(u_{ix},\ u_{iy},\ x_i u_{iy} - y_i u_{ix})$$다.

$$A^\top\mathbf{u} = \Big(\textstyle\sum u_{ix},\ \sum u_{iy},\ \sum (x_i u_{iy} - y_i u_{ix})\Big)$$

$$A^\top A$$는 대각선 밖이 모두 0인 대각 행렬(diagonal matrix)이다. 그래서 세 식이 서로 얽히지 않는다. 줄마다 $$A^\top\mathbf{u}$$의 성분을 $$A^\top A$$의 대각 값으로 나누기만 하면 위의 세 줄이 된다.

</details>

예시 치수를 넣으면 $$4(l_x^2 + l_y^2) = 4(0.04 + 0.0196) = 0.2384\ \mathrm{m^2}$$이다.

### 5.2 속도를 월드 좌표로 돌려 쌓기

**몸통 속도를 월드 좌표로 돌려 쌓는다.** 로봇 위치 $$(x, y, \theta)$$는 바닥에 고정된 월드 좌표로 쌓아야 한다. 그래서 마지막으로 몸통 좌표 속도를 월드로 돌려 더한다. 돌리는 계산은 3절의 회전 행렬 $$R(\theta)$$를 곱하는 것과 같다. $$\Delta t$$ (delta t, 델타 티)는 오도메트리 계산 한 주기의 시간(초)이다. $$\mathrel{+}=$$는 왼쪽 값에 오른쪽 값을 더해 쌓는다는 코드 표기다.

$$x \mathrel{+}= (\hat v_x\cos\theta - \hat v_y\sin\theta)\,\Delta t$$

$$y \mathrel{+}= (\hat v_x\sin\theta + \hat v_y\cos\theta)\,\Delta t$$

$$\theta \mathrel{+}= \hat\omega\,\Delta t$$

### 5.3 치수를 틀리게 넣으면 오도메트리가 어떻게 어긋나나

오도메트리 계산에는 로봇의 치수가 들어간다. 모듈 위치, 바퀴 반지름, 구동 기어비다. 설정 파일에 이 숫자를 틀리게 넣으면 어떤 일이 생기는지 두 예로 계산한다. 숫자는 모두 예시 값이다.

**오차 ①: 모듈 좌우 위치.** 위 $$\hat\omega$$ 식에는 모듈 위치가 들어간다. 실제 좌우 거리는 0.14 m인데 설정에 0.175 m를 넣었다고 하자. 그러면 오도메트리가 회전을 약 9 % 적게 잰다(계산).

제자리 회전을 예로 계산한다. 회전 오차만 따로 보려고 몸통 속도 $$\mathbf{v}$$가 0인 경우를 골랐다. 실제 바퀴는 진짜 위치 $$l_x$$, $$l_y$$로 돈다. 계산은 설정에 넣은 틀린 위치로 한다. 글자 위 물결(tilde, 틸데)은 설정에 넣은 값이라는 표시다. 곧 $$\tilde l_x$$, $$\tilde l_y$$는 설정의 앞뒤·좌우 거리다. 잰 회전 $$\hat\omega$$와 실제 회전 $$\omega$$의 비는 이렇다.

$$\hat\omega = \omega\,\frac{\tilde l_x l_x + \tilde l_y l_y}{\tilde l_x^2 + \tilde l_y^2} = \omega\,\frac{0.04 + 0.0245}{0.04 + 0.030625} = 0.913\,\omega$$

<details class="deriv" markdown="1">
<summary>유도 과정 펼치기: 틀린 위치를 넣으면 잰 회전이 0.913배가 되는 이유</summary>

<span class="eqref" tabindex="0">3절 식<span class="eqref-tip">3절 강체 속도장: 몸통 좌표로 본 바퀴 i의 속도<br>$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i \;\Rightarrow\; u_{ix} = v_x - \omega\,y_i,\ \ u_{iy} = v_y + \omega\,x_i$$</span></span> $$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i$$에서 $$\mathbf{v} = 0$$이면 $$\mathbf{v}$$ 항이 빠진다. 그래서 실제 바퀴 속도는 $$\mathbf{u}_i = \omega S\mathbf{r}_i$$다. 계산은 설정에 넣은 틀린 위치 $$\tilde{\mathbf{r}}_i$$로 한다. 곧 위에서 구한 $$\hat\omega$$ 식의 $$x_i$$, $$y_i$$, $$l_x$$, $$l_y$$ 자리에 설정값이 들어간다.

$$\hat\omega = \frac{\sum_i (\tilde x_i u_{iy} - \tilde y_i u_{ix})}{4(\tilde l_x^2 + \tilde l_y^2)}$$

실제 바퀴 속도 $$\mathbf{u}_i = \omega S\mathbf{r}_i$$를 $$S\,\mathbf{r}_i = (-y_i,\ x_i)$$로 풀어 쓴다. 그 성분 $$u_{ix} = -\omega y_i$$, $$u_{iy} = \omega x_i$$를 넣는다.

$$\hat\omega = \omega\,\frac{\sum_i (\tilde x_i x_i + \tilde y_i y_i)}{4(\tilde l_x^2 + \tilde l_y^2)}$$

네 바퀴는 위치 부호만 다르고 크기가 같다. 그래서 분자의 합은 바퀴 하나 몫의 4배다. 분모의 4와 지워지면 본문의 0.913 식이 된다.

</details>

아래 그림은 위 식의 0.913이 어디서 나오는지 한 장으로 보려고 넣었다. 모듈 위치 차이와 그 결과로 회전을 적게 재는 모습이 함께 있다.

![(가) 모듈은 실제로 중심에서 좌우 0.14 m인데 설정은 0.175 m이고, 앞뒤 0.20 m는 같다. (나) 몸통이 제자리에서 360° 도는 동안 오도메트리가 잰 각은 점점 뒤처져 329°에 그친다. 31° 모자란다.](/assets/img/posts/swerve/swerve-odom-module-y-error.mp4 "모듈이 더 바깥에 있다고 설정하면 한 바퀴를 돌아도 31° 적게 잰다 (모형 계산)")

- (가) 몸통을 위에서 본 그림이다. 위쪽이 몸통 앞이다. 검정 점이 실제 모듈 위치 $$y = \pm 0.14$$ m다. 빨간 원이 설정에 넣은 위치 $$y = \pm 0.175$$ m다. 앞뒤 위치 $$x = \pm 0.20$$ m는 둘이 같다. 주황 화살표는 제자리 회전 때의 실제 바퀴 속도다. 오도메트리는 이 주황 화살표를 엔코더로 읽는다. 하지만 계산에는 검정 점이 아니라 빨간 원 위치를 넣는다.
- (나) 몸통이 실제로 360° 돌 때(바깥 파랑) 오도메트리가 쌓은 각(안쪽 빨강)이다. $$360^\circ \times 0.913 \approx 329^\circ$$라서 빨간 호가 약 31° 모자란다.

(가)의 주황 화살표는 <span class="eqref" tabindex="0">3절 식<span class="eqref-tip">3절 강체 속도장: 몸통 좌표로 본 바퀴 i의 속도<br>$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i \;\Rightarrow\; u_{ix} = v_x - \omega\,y_i,\ \ u_{iy} = v_y + \omega\,x_i$$</span></span> $$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i$$에 $$\mathbf{v} = 0$$을 넣은 $$\mathbf{u}_i = \omega S\mathbf{r}_i$$를 검정 점 위치로 계산한 것이다. (나)의 329°는 바로 위에서 본 $$\hat\omega = \omega\,(\tilde l_x l_x + \tilde l_y l_y)/(\tilde l_x^2 + \tilde l_y^2)$$에 숫자를 넣어 나온 0.913에 360°를 곱한 값이다. 이 그림은 바퀴가 미끄러지지 않는다고 놓고 계산한 모형 예측이다.

**거꾸로 풀면 진짜 위치를 찾는다.** 위에서 구한 $$\hat\omega$$와 $$\omega$$의 관계식은 틀린 설정을 찾아내는 데도 쓸 수 있다. 카메라처럼 바퀴와 따로 재는 센서로 실제 회전을 재면 $$\hat\omega/\omega$$를 안다. 카메라는 바퀴 설정의 영향을 받지 않기 때문이다. 앞뒤 거리 $$l_x$$를 안다면 위 식에서 모르는 값은 실제 좌우 거리 $$l_y$$ 하나만 남는다.

$$l_y = \frac{(\hat\omega/\omega)(\tilde l_x^2 + \tilde l_y^2) - \tilde l_x l_x}{\tilde l_y}$$

예시 값을 넣으면 $$(0.913 \times 0.070625 - 0.04)/0.175 \approx 0.14$$ m로 되돌아온다. 이 계산은 바퀴가 미끄러지지 않을 때만 맞다.

**오차 ②: 바퀴 반지름과 구동 기어비.** 이번에는 실제 바퀴 반지름이 0.0508 m, 구동 기어비가 7.03125인데 설정에 0.075 m와 8.14를 넣었다고 하자. 이 오차는 실제 속도를 명령의 0.784배로 낮춘다. 그런데 바퀴 엔코더로 계산한 오도메트리에는 이 오차가 보이지 않는다.

바퀴 속도 계산은 $$s = r\,\dot\theta_m / G_d$$ 꼴이다. $$\dot\theta_m$$ (세타 엠 닷, 첨자 m은 motor)은 구동 모터 각속도(rad/s)다. 몸통 각 $$\theta$$와는 다른 기호다. $$G_d$$는 구동 기어비다. 모터가 $$G_d$$ 바퀴 돌 때 바퀴가 1 바퀴 돈다. 바퀴가 1 rad 돌 때 접점은 $$r$$만큼 간다. 조향이 돌 때 구동 모터가 기어에 끌려 도는 몫은 [④ 조향과 구동의 짝](/posts/swerve-steer-drive-coupling/) 글에서 따로 뺀다.

**오도메트리에 안 보이는 이유.** 명령과 오도메트리가 같은 설정을 쓰면 같은 틀린 $$\tilde r$$, $$\tilde G_d$$를 두 번 쓴다. 한 번은 명령 속도를 모터 속도로 바꿀 때다. 또 한 번은 모터 속도를 오도메트리 속도로 되돌릴 때다. 두 번의 오차가 서로 지워져 오도메트리는 명령과 똑같이 나온다. 하지만 실제 바퀴는 진짜 $$r$$, $$G_d$$로 굴러 다른 속도로 간다. 그래서 "명령과 오도메트리는 맞는데 실제만 다른" 상태가 된다. 실제와 명령의 비는 이렇다.

$$\frac{v_{\text{실제}}}{v_{\text{명령}}} = \frac{r\,/\,G_d}{\tilde r\,/\,\tilde G_d} = \frac{0.0508\,/\,7.03125}{0.075\,/\,8.14} = 0.784$$

이것은 카메라처럼 바퀴와 따로 재는 바깥 센서 없이는 안 보이는 22 % 오차다. 이 값은 예시 치수로 한 계산이다.

아래 흐름도는 "두 번의 오차가 서로 지워진다"를 숫자가 흐르는 순서대로 따라가 보려고 넣었다.

![명령 0.3 m/s를 틀린 반지름 0.075 m와 기어비 8.14로 바꿔 모터가 32.6 rad/s로 돈다. 오도메트리는 같은 값으로 되돌려 0.300 m/s지만, 실제 바퀴는 명령의 0.784배인 0.235 m/s로 구른다.](/assets/img/posts/swerve/swerve-radius-gear-cancel.svg "틀린 값이 오도메트리에서는 지워지고 실제 속도만 0.784배로 느리다 (모형 계산)")

- (가) 명령 경로다. 명령 속도 0.3 m/s(예시)를 설정 값 $$\tilde r = 0.075$$ m, $$\tilde G_d = 8.14$$로 모터 속도 $$\dot\theta_m = v\,\tilde G_d/\tilde r = 32.6$$ rad/s로 바꾼다. 실제 바퀴는 진짜 $$r = 0.0508$$ m, $$G_d = 7.03125$$로 구른다. 그래서 실제 속도는 $$s = r\,\dot\theta_m/G_d = 0.235$$ m/s 다(초록 상자).
- (나) 오도메트리 경로다. 모터 엔코더가 읽은 같은 32.6 rad/s를 같은 설정 값으로 되돌린다. $$\tilde G_d/\tilde r$$로 곱한 것을 $$\tilde r/\tilde G_d$$로 다시 곱하므로 틀린 값이 지워진다. 그래서 오도메트리는 명령과 같은 0.300 m/s가 된다.

두 빨간 상자는 위 문단의 바퀴 속도 계산 $$s = r\,\dot\theta_m/G_d$$와 그 역계산에 틀린 $$\tilde r$$, $$\tilde G_d$$를 넣은 자리다. 초록 상자만 진짜 값을 쓴다. 그래서 그림의 실제 속도는 명령의 0.784배이고, 이 값은 바로 위 식과 같다. 명령과 오도메트리는 둘 다 설정 값만 거치므로 서로 맞아 보인다. 이 차이는 카메라처럼 바퀴와 따로 재는 바깥 센서로만 보인다. 이 흐름도는 모터가 명령 속도를 그대로 낸다고 놓은 계산(모형 예측)이다. 0.3 m/s는 예시 명령이다.

## 6. 순간 회전 중심: 모든 바퀴가 한 점 둘레를 돈다

이 절은 "돌면서 움직이는 몸통의 바퀴 속도를 더 간단히 볼 수 없나"에 답한다. 답은 한 점, 곧 순간 회전 중심이다. 이 점으로 보면 다음 절의 특이점이 언제 생기는지 바로 보인다.

**순간 회전 중심은 속도가 0인 점이다.** $$\omega \ne 0$$이면 몸통과 같이 움직이는 평면 위에 속도가 0인 점 $$\mathbf{c}$$ (center, 중심)가 하나 있다. 이 점이 순간 회전 중심(instantaneous center of rotation, ICR)이다. $$\omega = 0$$이면 모든 점이 같은 속도 $$\mathbf{v}$$로 움직인다. 그래서 서 있지 않는 한 이런 점이 없다. <span class="eqref" tabindex="0">3절 식<span class="eqref-tip">3절 강체 속도장: 몸통 좌표로 본 바퀴 i의 속도<br>$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i \;\Rightarrow\; u_{ix} = v_x - \omega\,y_i,\ \ u_{iy} = v_y + \omega\,x_i$$</span></span>에서 바퀴 위치 자리에 $$\mathbf{c}$$를 두고 속도를 0으로 놓아 풀면 점의 위치가 나온다.

$$\mathbf{c} = \frac{S\,\mathbf{v}}{\omega} = \left(-\frac{v_y}{\omega},\ \frac{v_x}{\omega}\right)$$

이 $$\mathbf{c}$$로 바퀴 속도를 다시 쓰면 이렇다. 바퀴 속도가 $$\omega$$와 "회전 중심 → 바퀴" 화살표 $$\mathbf{r}_i - \mathbf{c}$$만으로 정해진다.

$$\mathbf{u}_i = \omega\,S\,(\mathbf{r}_i - \mathbf{c})$$

<details class="deriv" markdown="1">
<summary>유도 과정 펼치기: 회전 중심의 위치와 바퀴 속도 식</summary>

<span class="eqref" tabindex="0">3절 식<span class="eqref-tip">3절 강체 속도장: 몸통 좌표로 본 바퀴 i의 속도<br>$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i \;\Rightarrow\; u_{ix} = v_x - \omega\,y_i,\ \ u_{iy} = v_y + \omega\,x_i$$</span></span> $$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i$$에서 바퀴 위치 $$\mathbf{r}_i$$ 자리에 $$\mathbf{c}$$를 두고 속도를 0으로 놓는다.

$$\mathbf{v} + \omega\,S\,\mathbf{c} = 0$$

$$S^{-1}$$ (S inverse, 에스 인버스)은 <span class="tip" tabindex="0">역행렬<span class="tip-body">$$S$$를 곱한 효과를 되돌리는 행렬이다.</span></span>이다. $$S$$가 왼쪽으로 90° 돌리기이므로 $$S^{-1}$$은 오른쪽으로 90° 돌리기다. 그래서 $$-S$$와 같다. $$\omega S\mathbf{c} = -\mathbf{v}$$로 옮긴 뒤 양변에 이것을 곱해 풀면 본문의 $$\mathbf{c}$$ 식이 나온다.

모든 바퀴 속도를 회전 중심 기준으로 보려고, $$\mathbf{v} = -\omega S\mathbf{c}$$를 <span class="eqref" tabindex="0">3절 식<span class="eqref-tip">3절 강체 속도장: 몸통 좌표로 본 바퀴 i의 속도<br>$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i \;\Rightarrow\; u_{ix} = v_x - \omega\,y_i,\ \ u_{iy} = v_y + \omega\,x_i$$</span></span>에 다시 넣는다. 그러면 $$\mathbf{u}_i = -\omega S\mathbf{c} + \omega S\mathbf{r}_i$$다. 이것을 $$\omega S$$로 묶으면 본문의 $$\mathbf{u}_i = \omega\,S\,(\mathbf{r}_i - \mathbf{c})$$가 된다.

</details>

**뜻: 바퀴 속도는 중심에서 그은 선에 수직이다.** $$S$$는 90° 회전이다. 그래서 모든 바퀴 속도는 "회전 중심 → 바퀴" 선에 수직이다. 크기는 $$\omega$$ 곱하기 그 거리다. 4절 예(앞 0.3 m/s, 왼쪽 회전 0.8 rad/s)에서는 $$v_x/\omega = 0.3/0.8 = 0.375$$다. 그래서 중심이 $$(0, 0.375)$$, 곧 몸통 왼쪽 0.375 m다. 4절 그림 (나)가 이 모습이다. 그 그림의 빨간 동그라미가 이 점 $$\mathbf{c}$$이고, 네 바퀴 방향이 모두 이 점에서 바퀴로 그은 점선에 수직이다.

**이 관점이 조향에 중요한 이유.** 회전 중심이 바퀴 근처로 오면 그 바퀴의 속도가 0에 가까워진다. 위 식에서 바퀴 속력이 $$\omega$$ 곱하기 회전 중심에서 바퀴까지 거리 $$\lVert\mathbf{r}_i - \mathbf{c}\rVert$$ 이기 때문이다. 다음 절의 특이점이 바로 그 상황이다. 특이점(singularity)은 바퀴 속도가 0이라 식이 바퀴 각을 하나로 정하지 못하는 상태다.

## 7. 역기구학 답을 쓸 때의 세 문제: 두 해 · 특이점 · 민감도

4절의 역기구학 답을 바퀴에 그대로 보내면 세 문제가 생긴다. 첫째, 같은 움직임을 만드는 답이 둘이다. 둘째, 바퀴 속도가 0이면 바퀴 각이 정해지지 않는다. 셋째, 바퀴가 느리면 작은 명령 변화에도 바퀴 각이 크게 돈다. 이 절은 세 문제가 왜 생기고 제어기가 어떻게 다루는지에 답한다. 셋째 문제는 로봇이 느릴 때 조향이 크게 자주 되도는 까닭이라서 특히 중요하다.

### 7.1 두 해와 뒤집기

**같은 움직임을 만드는 답이 둘이다.** 바퀴는 180° 돌려 거꾸로 굴려도 같은 접점 속도를 낸다. 그래서 조향은 언제나 최대 90°만 돌면 된다. <span class="eqref" tabindex="0">2절 식<span class="eqref-tip">2절 굴림 조건: 바퀴 속도는 바퀴가 보는 방향으로만<br>$$\mathbf{u}_i = r\,\dot\varphi_i\,\mathbf{e}(\delta_i),\ \ \mathbf{e}(\delta) = (\cos\delta,\ \sin\delta)$$</span></span> $$\mathbf{u}_i = r\,\dot\varphi_i\,\mathbf{e}(\delta_i)$$에서 $$(\dot\varphi, \delta)$$와 $$(-\dot\varphi, \delta + \pi)$$는 같은 $$\mathbf{u}$$를 만든다. 바퀴 방향을 180° 돌리면 $$\mathbf{e}$$가 정반대를 가리킨다. 바퀴를 거꾸로 굴리면 부호가 한 번 더 뒤집혀 원래 방향으로 돌아온다.

$$r(-\dot\varphi)\,\mathbf{e}(\delta + \pi) = r\dot\varphi\,\mathbf{e}(\delta)$$

그래서 목표 각이 지금 각에서 90° 넘게 떨어져 있으면, 180° 반대쪽 각으로 가고 바퀴를 거꾸로 굴린다. 이것이 뒤집기다. 공개 라이브러리의 스워브 기구학에도 이 뒤집기 처리가 있다[^wpilib]. 제자리 회전($$v_x = v_y = 0$$, $$\omega > 0$$)이 그 예다. 몸통 속도가 0이므로 <span class="eqref" tabindex="0">3절 식<span class="eqref-tip">3절 강체 속도장: 몸통 좌표로 본 바퀴 i의 속도<br>$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i \;\Rightarrow\; u_{ix} = v_x - \omega\,y_i,\ \ u_{iy} = v_y + \omega\,x_i$$</span></span>은 $$\mathbf{u}_i = \omega\,S\,\mathbf{r}_i = \omega(-y_i,\ x_i)$$만 남는다. 앞왼 바퀴는 $$(x_i, y_i) = (0.20, 0.14)$$라서 속도가 $$\omega(-0.14,\ 0.20)$$이다. 그 방향 각은 $$\operatorname{atan2}(0.20, -0.14) = 125^\circ$$다. 바퀴가 지금 0°(앞)를 보고 있다고 하자. 그러면 차이가 90°를 넘는다. 그래서 반대쪽 $$125^\circ - 180^\circ = -55^\circ$$로 가고 바퀴를 거꾸로 굴린다.

아래 그림은 두 해와 제자리 회전 예를 바퀴 그림으로 확인하려고 넣었다.

![(가) 조향각 30°로 앞으로 구르는 바퀴와 (나) 180° 돌아 거꾸로 구르는 바퀴의 접점 속도가 같다. (다) 제자리 회전의 앞왼 바퀴는 0°에서 125°를 도는 대신 −55°로 돌아 거꾸로 구른다.](/assets/img/posts/swerve/swerve-two-solutions-flip.mp4 "바퀴를 180° 돌려 거꾸로 굴려도 접점 속도는 같아서 덜 도는 쪽을 고른다 (예시 값)")

- (가) 조향각 $$\delta$$(예시 30°)로 바퀴 앞면(흰 삼각형) 쪽으로 굴리는 해 $$(\dot\varphi, \delta)$$다. 초록 점선이 $$\mathbf{e}(\delta)$$다. 검정 화살표가 접점 속도 $$\mathbf{u}$$다.
- (나) 바퀴를 180° 돌린 해 $$(-\dot\varphi, \delta+\pi)$$다. 흰 삼각형과 초록 점선 $$\mathbf{e}(\delta+\pi)$$가 (가)와 정반대를 가리킨다. 바퀴를 앞면 반대쪽으로 굴리므로 검정 $$\mathbf{u}$$는 (가)와 같다.
- (다) 제자리 회전 때의 앞왼 바퀴다(오른쪽 위 작은 그림의 주황 점). 위쪽이 몸통 앞이다. 주황 화살표가 필요한 접점 속도 $$\omega(-0.14,\ 0.20)$$다. 그 방향은 125°다. 지금 0°(회색 바퀴)에서 ① 그대로 125°를 돌 수도 있다. ② 반대쪽 −55°로 55°만 돌고 바퀴를 거꾸로 굴릴 수도 있다. 차이가 90°를 넘으므로 ② 를 고른다.

(가)와 (나)는 바로 위 식 $$r(-\dot\varphi)\,\mathbf{e}(\delta + \pi) = r\dot\varphi\,\mathbf{e}(\delta)$$의 양변을 하나씩 그린 것이다. 두 해 모두 <span class="eqref" tabindex="0">2절 식<span class="eqref-tip">2절 굴림 조건: 바퀴 속도는 바퀴가 보는 방향으로만<br>$$\mathbf{u}_i = r\,\dot\varphi_i\,\mathbf{e}(\delta_i),\ \ \mathbf{e}(\delta) = (\cos\delta,\ \sin\delta)$$</span></span> $$\mathbf{u}_i = r\,\dot\varphi_i\,\mathbf{e}(\delta_i)$$를 만족한다. (다)의 주황 화살표는 <span class="eqref" tabindex="0">3절 식<span class="eqref-tip">3절 강체 속도장: 몸통 좌표로 본 바퀴 i의 속도<br>$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i \;\Rightarrow\; u_{ix} = v_x - \omega\,y_i,\ \ u_{iy} = v_y + \omega\,x_i$$</span></span> $$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i$$에 $$\mathbf{v} = 0$$을 넣은 $$\mathbf{u}_i = \omega\,S\,\mathbf{r}_i$$로 계산한 값이다.

**경계에서 떨지 않게: 여유 $$h$$.** 뒤집기의 문제는 90° 경계다. 목표가 90° 근처에서 흔들리면 뒤집기가 켜졌다 꺼졌다 한다. 그때마다 바퀴 목표 각이 180°씩 바뀐다. 그래서 여유 $$h$$ (hysteresis의 머리글자)를 둔다. $$\Delta\delta$$는 목표 각에서 지금 각을 뺀 차이다. 그 크기 $$\lvert\Delta\delta\rvert$$가 90°보다 $$h$$ 넘게 크면 뒤집기를 켠다. 90°보다 $$h$$ 넘게 작아지면 끈다. 둘 사이에서는 직전 상태를 그대로 둔다. 목표가 90° 근처에서 $$h$$보다 작게 흔들리면 두 문턱 중 어느 것도 넘지 못한다. 그래서 뒤집기가 바뀌지 않는다. 켜는 문턱과 끄는 문턱을 이렇게 다르게 두는 방법을 <span class="tip" tabindex="0">hysteresis(히스테리시스)<span class="tip-body">켤 때와 끌 때 경계를 달리해 경계에서 떨지 않게 하는 방법</span></span>라 부른다.

$$\text{뒤집기 켜기: } \lvert\Delta\delta\rvert > \tfrac{\pi}{2} + h,\qquad \text{끄기: } \lvert\Delta\delta\rvert < \tfrac{\pi}{2} - h$$

여유의 크기는 설계자가 고른다. 아래 예시는 $$h = 10^\circ$$ (0.1745 rad)를 쓴다. 대신 바퀴가 도는 각의 최대는 90°에서 $$90^\circ + h$$로 조금 늘어난다.

아래 그림은 여유 $$h$$가 경계의 떨림을 어떻게 막는지 보려고 넣었다. 같은 신호에 두 규칙을 걸어 비교했다. 신호는 설명용으로 만든 예시이고 측정 기록이 아니다.

![목표 각과 지금 각의 차이가 5초까지 90° 위아래로 흔들리다 100°를 넘는 신호다. 문턱이 90° 하나면 뒤집기가 8초에 14번 바뀐다. 켜기 100°, 끄기 80°로 나누면 약 5.6초에 한 번만 바뀐다.](/assets/img/posts/swerve/swerve-flip-hysteresis.svg "여유 10°를 두면 14번 바뀌던 뒤집기가 한 번만 바뀐다 (예시 값)")

- (가) 예시 신호 $$\lvert\Delta\delta\rvert$$다. 처음 5초는 90° 근처에서 위아래로 흔들린다. 5초 뒤에는 목표가 확실히 90°를 넘어간다. 남색 점선은 $$h = 10^\circ$$일 때의 켜기 문턱 100°와 끄기 문턱 80°다.
- (나) 여유가 없을 때($$h = 0$$)다. 두 문턱이 모두 90°라서 신호가 90°를 지날 때마다 뒤집기가 바뀐다. 8초 동안 14번 바뀐다.
- (다) 여유 $$h = 10^\circ$$를 둘 때다. 처음 5초의 흔들림은 80°~100° 띠 안에 머문다. 그래서 직전 상태(끔)를 그대로 둔다. 신호가 100°를 넘을 때 한 번만 바뀐다.

이 그림은 위 식, 곧 켜기 $$\lvert\Delta\delta\rvert > \tfrac{\pi}{2} + h$$와 끄기 $$\lvert\Delta\delta\rvert < \tfrac{\pi}{2} - h$$를 시간축에 그대로 적용한 것이다. (나)의 14번은 예시 신호에서 나온 횟수이고 측정값이 아니다.

### 7.2 특이점

**바퀴 속도가 0이면 각이 없다.** $$s_i = 0$$이면 $$\delta_i = \operatorname{atan2}(0, 0)$$이 정의되지 않는다. 길이 0인 화살표에는 방향이 없기 때문이다. 이런 때는 두 경우다. 몸통이 서 있을 때, 그리고 회전 중심이 바퀴 위에 올 때다. 이때 쓰는 처리는 직전 조향각을 그대로 두는 것이다. 바퀴 속력이 정해 둔 작은 값(예를 들어 0.001 m/s) 이하면 $$\operatorname{atan2}$$를 계산하지 않는다. 정해지지 않은 각을 따라 바퀴를 이리저리 돌리지 않으려는 것이다.

아래 그림은 "회전 중심이 바퀴 위에 올 때"가 어떤 모습인지, 그 근처에서 바퀴 각이 어떻게 되는지 보려고 넣었다.

![(가) 회전 중심이 앞왼 바퀴 위에 오면 속도가 0이라 방향이 없다. 나머지는 0.224, 0.320, 0.391 m/s다. (나) 중심이 2 cm 앞을 지나면 속력은 0.016 m/s까지 떨어지고, 8 cm 사이에 각이 약 127° 돈다.](/assets/img/posts/swerve/swerve-singularity-icr-on-wheel.svg "회전 중심이 바퀴 옆을 지나기만 해도 바퀴 각이 크게 돈다 (모형 계산)")

- (가) 몸통을 위에서 본 그림이다. 위쪽이 몸통 앞이다. 예시 명령 $$v_x = 0.112$$ m/s, $$v_y = -0.16$$ m/s, $$\omega = 0.8$$ rad/s를 고르면 회전 중심 $$\mathbf{c} = (-v_y/\omega,\ v_x/\omega) = (0.20, 0.14)$$ m가 앞왼 바퀴 위에 온다(빨간 동그라미). 나머지 세 바퀴의 빨간 화살표는 회색 점선(중심 → 바퀴)에 수직이다. 중심에서 멀수록 화살표가 길다. 앞왼 바퀴는 속도가 0이라 그릴 화살표가 없다. 회색 방사선은 어느 방향이든 될 수 있다는 뜻이다.
- (나) 회전 중심을 앞왼 바퀴 옆으로 지나가게 옮기며 앞왼 바퀴의 속력(위)과 각 $$\delta$$(아래)를 계산했다. 빨간 점선은 중심이 바퀴 위를 정확히 지날 때다. 속력이 0으로 떨어지고, 각이 −180°에서 0°로 한순간에 뛴다. 남색 실선은 중심이 바퀴 2 cm 앞을 지날 때다. 속력은 0.016 m/s까지만 떨어진다. 그런데 중심이 0.10 m에서 0.18 m로 8 cm 움직이는 동안 각이 약 127° 돈다. −180°와 180°는 같은 방향이라 한쪽으로 모아 그렸다.

(가)의 화살표와 (나)의 곡선은 모두 6절에서 회전 중심으로 다시 쓴 $$\mathbf{u}_i = \omega\,S\,(\mathbf{r}_i - \mathbf{c})$$로 계산했다. 이 식은 <span class="eqref" tabindex="0">3절 식<span class="eqref-tip">3절 강체 속도장: 몸통 좌표로 본 바퀴 i의 속도<br>$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i \;\Rightarrow\; u_{ix} = v_x - \omega\,y_i,\ \ u_{iy} = v_y + \omega\,x_i$$</span></span> $$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i$$에 $$\mathbf{v} = -\omega S\mathbf{c}$$를 넣은 것이다. 바퀴가 중심과 겹치면 $$\mathbf{r}_i - \mathbf{c} = 0$$이라 $$\mathbf{u}_i = 0$$이다. 그러면 4절에서 구한 $$\delta_i = \operatorname{atan2}(u_{iy},\ u_{ix})$$가 $$\operatorname{atan2}(0, 0)$$이 되어 각이 정해지지 않는다. 그래서 이때는 직전 조향각을 그대로 둔다. (나)의 남색 실선처럼 겹치지 않아도 가까우면 각이 크게 흔들린다. 그 이유는 바로 아래 7.3절에서 식으로 본다. 명령 값은 계산을 위한 예시다.

### 7.3 민감도

**느린 바퀴일수록 각이 크게 돈다.** 민감도(sensitivity)는 입력이 조금 바뀔 때 출력이 얼마나 바뀌는지다. 결론부터 쓰면 바퀴가 느릴수록 같은 명령 변화가 바퀴 각을 크게 돌린다. 바퀴 각은 바퀴 속도 화살표 $$\mathbf{u}_i$$의 방향이다. 화살표가 짧으면 끝을 조금만 밀어도 방향이 크게 바뀐다.

**명령 한 칸으로 보면.** 경로 추종기는 지도 위 경로를 따라가도록 매 주기 몸통 속도 명령을 내는 프로그램이다. 속도 후보를 여러 칸으로 나눠 놓고 그중 하나를 고르는 추종기도 있다. 예를 들어 옆 속도 −0.08~0.08 m/s를 후보 7개로 나누면 한 칸이 약 0.027 m/s 다(예시 값). 아래 그림은 이 한 칸이 바퀴 각을 얼마나 돌리는지 보려고 넣었다.

![옆 속도 한 칸 0.027 m/s를 더했을 때 바퀴 각의 변화다. (가) 앞 0.3 m/s로 빠르면 5.1°만 돈다. (나) 앞 0.053 m/s로 느리면 같은 한 칸에 27°를 돈다.](/assets/img/posts/swerve/swerve-steer-sensitivity.svg "옆 속도를 똑같이 한 칸 더해도 느린 바퀴는 27°나 돈다 (예시 값)")

- (가) 앞으로 0.3 m/s로 빠르게 갈 때 옆 속도를 한 칸 더했다. 바퀴 각이 5.1°만 바뀐다.
- (나) 앞으로 0.053 m/s로 느리게 갈 때 같은 한 칸을 더했다. 바퀴 각이 27°나 바뀐다.

**식으로 쓰면.** 조향각이 몸통 명령에 얼마나 민감한지 미분해 본다. 출발점은 바퀴 각의 정의다.

$$\delta = \operatorname{atan2}(u_y, u_x)$$

$$d$$는 아주 작은 변화량을 뜻한다. 예를 들어 $$d\delta$$는 바퀴 각의 아주 작은 변화다. 미분한 결과를 말로 쓰면 이렇다. 바퀴 속도 변화 중 옆(왼쪽) 성분만 바퀴를 돌린다. 그 몫은 현재 속력 $$s$$로 나뉜다. 앞 성분 변화는 속력만 바꾼다. 식으로는 $$d\delta = (d\mathbf{u}\cdot\mathbf{n})/s$$다. 여기서 $$\mathbf{n}$$은 2절에서 정한 바퀴 옆 방향 단위벡터 $$\mathbf{n}(\delta) = (-\sin\delta,\ \cos\delta)$$다. 시간으로 나누면 필요한 조향 속도가 나온다.

$$\dot\delta_i = \frac{u_{ix}\,\dot u_{iy} - u_{iy}\,\dot u_{ix}}{s_i^2}$$

<details class="deriv" markdown="1">
<summary>유도 과정 펼치기: 조향 속도 식의 분모가 속력의 제곱인 이유</summary>

$$\operatorname{atan2}$$는 사분면에 따라 나눠 정의된 함수라 바로 미분하기 번거롭다. 그래서 대신 4절에서 쓴 성분 식 $$u_x = s\cos\delta$$, $$u_y = s\sin\delta$$를 미분해 $$d\delta$$를 구한다. <span class="tip" tabindex="0">곱의 미분(product rule)<span class="tip-body">두 함수의 곱은 한쪽만 미분하고 다른 쪽은 그대로 둔 두 항을 더해 미분한다.</span></span>으로 두 줄이 나온다.

$$du_x = \cos\delta\,ds - s\sin\delta\,d\delta$$

$$du_y = \sin\delta\,ds + s\cos\delta\,d\delta$$

$$ds$$를 없애려고 $$u_x\,du_y - u_y\,du_x$$를 만든다. $$ds$$ 항은 $$s\cos\delta\sin\delta\,ds - s\sin\delta\cos\delta\,ds = 0$$으로 지워진다. $$d\delta$$ 항만 남는다.

$$u_x\,du_y - u_y\,du_x = s^2(\cos^2\delta + \sin^2\delta)\,d\delta = s^2\,d\delta$$

$$d\delta = \frac{u_x\,du_y - u_y\,du_x}{u_x^2 + u_y^2}$$

분자를 $$s$$로 나누면 $$(du_x, du_y)\cdot(-\sin\delta, \cos\delta) = d\mathbf{u}\cdot\mathbf{n}$$이다. 곧 $$d\delta = (d\mathbf{u}\cdot\mathbf{n})/s$$다. 양변을 시간으로 나누면 본문의 $$\dot\delta_i$$ 식이 된다.

</details>

**분모 $$s_i^2$$가 증폭기다.** 바퀴가 느릴수록 같은 명령 변화가 훨씬 큰 조향 속도를 요구한다. 곧게 가는 중($$u_y = 0$$)에 옆 속도만 조금 바뀌는 경우를 보자. 회전이 없으면 <span class="eqref" tabindex="0">3절 식<span class="eqref-tip">3절 강체 속도장: 몸통 좌표로 본 바퀴 i의 속도<br>$$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i \;\Rightarrow\; u_{ix} = v_x - \omega\,y_i,\ \ u_{iy} = v_y + \omega\,x_i$$</span></span> $$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i$$에서 회전 몫이 빠진다. 그래서 $$u_x = v_x$$, $$s = v_x$$이고 옆 성분 변화는 $$\Delta v_y$$다. 위 $$d\delta$$ 식에 넣으면 이렇게 된다. $$\approx$$는 변화가 작을 때만 맞는 근사라는 뜻이다.

$$\Delta\delta \approx \frac{\Delta v_y}{v_x}$$

| 앞 속도 $$v_x$$ | 옆 속도 한 칸 0.027 m/s에 바퀴가 도는 각 |
|---|---|
| 0.053 m/s | 27° |
| 0.3 m/s | 5.1° |

표의 각은 근사식 대신 4절에서 구한 $$\delta_i = \operatorname{atan2}(u_{iy},\ u_{ix})$$로 정확히 계산한 값이다. 위 민감도 그림 두 칸의 바퀴 각 5.1°·27°가 이 표의 두 줄이다. 근사식으로 보면 두 칸은 같은 옆 속도 한 칸 0.027 m/s를 서로 다른 앞 속도 0.3 m/s와 0.053 m/s로 나눈 것이다. 근사식으로는 0.053 m/s에서 약 29°가 나온다. 느릴 때는 옆 속도 한 칸이 앞 속도에 비해 작지 않아 근사와 차이가 생긴다.

**느릴 때 조향이 떨리는 까닭이 여기 있다.** 경로 추종기가 옆 속도 후보 사이를 한 칸씩 오가면 바퀴는 느릴수록 크게 되돈다. 앞 속도 0.053 m/s에서는 한 칸마다 27°다. 위층 프로그램이 "조금" 바꾼 명령이 바퀴에서는 "크게" 바뀐다. 분모 $$s_i^2$$가 그 증폭기다.

## 8. 정리와 다음 글

이 글의 식은 모두 바퀴 하나의 굴림 조건에서 나왔다. 핵심만 모으면 이렇다.

| 절 | 식 | 뜻 |
|---|---|---|
| 2 | $$\mathbf{u}_i = r\,\dot\varphi_i\,\mathbf{e}(\delta_i)$$ | 바퀴는 지금 향한 방향으로만 민다 |
| 3 | $$\mathbf{u}_i = \mathbf{v} + \omega\,S\,\mathbf{r}_i$$ | 바퀴 속도는 몸통 속도에 회전 몫을 더한 것이다 |
| 4 | $$\delta_i = \operatorname{atan2}(u_{iy},\ u_{ix}),\ \ \dot\varphi_i = s_i / r$$ | 화살표의 방향이 조향각, 길이가 속력이다 |
| 5 | $$\hat v_x = \tfrac{1}{4}\sum_i u_{ix},\ \ \hat v_y = \tfrac{1}{4}\sum_i u_{iy}$$ | 몸통 속도는 네 바퀴 값의 평균 꼴이다 |
| 6 | $$\mathbf{u}_i = \omega\,S\,(\mathbf{r}_i - \mathbf{c})$$ | 모든 바퀴가 한 점 둘레를 돈다 |
| 7 | $$\Delta\delta \approx \Delta v_y / v_x$$ | 느릴수록 작은 명령 변화가 조향을 크게 돌린다 |

- **치수는 식의 일부다.** 모듈 위치가 틀리면 오도메트리의 회전이 어긋난다. 바퀴 반지름과 기어비가 틀리면 오도메트리는 멀쩡해 보이고 실제 속도만 다르다. 이 오차는 바퀴와 따로 재는 센서로 확인한다.
- **답을 그대로 보내지 않는다.** 뒤집기로 덜 도는 쪽을 고르고, 경계에는 여유를 둔다. 바퀴 속도가 0에 가까우면 직전 각을 지킨다.

기구학은 "어떤 속도를 내야 하나"까지만 답한다. 그 속도를 내는 데 전압과 힘이 얼마나 드는지는 다음 글에서 다룬다.

- 앞 글: [스워브 ① 왜 스워브인가: 옆으로 못 가는 바퀴에서 출발하기](/posts/swerve-drive-overview/)
- 다음 글: [스워브 ③ 동역학: 그 속도를 내는 데 드는 전압과 힘](/posts/swerve-dynamics/)

## 9. 출처

식은 이 글에서 직접 유도했다. 그래프와 숫자는 예시 치수로 계산한 값이고 측정값이 아니다. 아래 두 자료는 본문의 각주 번호와 같다.

[^muir]: Muir·Neuman(1987), 바퀴 로봇 기구학 모델링. [Kinematic Modeling of Wheeled Mobile Robots](https://ri.cmu.edu/publications/kinematic-modeling-of-wheeled-mobile-robots-2)
[^wpilib]: WPILib 스워브 기구학 문서. atan2 단계와 뒤집기 처리. [Swerve Drive Kinematics](https://docs.wpilib.org/en/stable/docs/software/kinematics-and-odometry/swerve-drive-kinematics.html)
