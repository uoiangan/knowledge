---
title: '正弦稳态，从相量图读出电流、功率和补偿量'
description: '把正弦统一成余弦有效值相量，辨别电表读数与复数之和，推导并联电容的补偿公式。'
order: 4
---

一只电流表读 $3\,\mathrm A$，另一只读 $4\,\mathrm A$，并联后总表为什么可能读 $5\,\mathrm A$？电表给出有效值，省去了相位。相位差决定两条电流波形在每一瞬间究竟相互增强多少。

## 把波形变成可计算的数

以余弦为基准，$\underline U=U\angle\theta$ 对应 $u(t)=\sqrt2U\cos(\omega t+\theta)$。相量的模 $U$ 取有效值，相位是余弦的初相。例如

$$
u(t)=100\sqrt2\sin(100\pi t+30^\circ)\,\mathrm V
$$

先利用 $\sin x=\cos(x-90^\circ)$，得到 $\underline U=100\angle(-60^\circ)\,\mathrm V$。这里 $\omega=100\pi\,\mathrm{rad/s}$，频率为 $50\,\mathrm{Hz}$。只有频率相同的正弦量才可以直接用这套相量相加。

为什么电感阻抗带正号？余弦求导后超前 $90^\circ$，幅度乘 $\omega$，相量里对应乘 $j\omega$。从 $u_L=L\,\mathrm di_L/\mathrm dt$ 和 $i_C=C\,\mathrm du_C/\mathrm dt$ 得到

$$
Z_R=R,\qquad Z_L=j\omega L,\qquad Z_C=\frac1{j\omega C}.
$$

串联时各段阻抗相加，并联时导纳 $Y=1/Z$ 相加。复数加减优先拆成实部和虚部，乘除则适合模与相角。

## 两块表的读数怎样合成

并联电路端电压取 $120\angle0^\circ\,\mathrm V$，一支路为 $40\,\Omega$ 纯电阻，另一支路容抗为 $30\,\Omega$。电流统一取流入负载为正。

$$
\underline I_R=3\,\mathrm A,\qquad
\underline I_C=\frac{120}{-j30}=j4\,\mathrm A.
$$

总电流为 $3+j4=5\angle53.13^\circ\,\mathrm A$。以电压方向为横轴，电阻电流向右，电容电流向上，两者正交才可以用勾股定理。若两支路读数相等，也只能推出阻抗模相同，不能据此认定阻抗相同。

复功率使用电流的共轭，使相角变成电压相位减电流相位。按吸收功率的参考方向，

$$
\underline S=\underline U\underline I^*=P+jQ
=120(3-j4)=360-j480\,\mathrm{VA}.
$$

有功功率为 $360\,\mathrm W$，无功功率为 $-480\,\mathrm{var}$，视在功率为 $600\,\mathrm{VA}$。负无功与电流超前电压都说明负载呈容性。再由 $120^2/40=360$ 验算有功。

## 从目标功率因数反求电容

另一个单相感性负载接理想 $200\,\mathrm V$、$50\,\mathrm{Hz}$ 电源，有功 $1.2\,\mathrm{kW}$，功率因数为 $0.6$，要求提高到 $0.8$ 且仍滞后。理想并联电容不消耗平均功率，电压不变，原负载工作状态也不变。

1. 由 $\tan\varphi_1=4/3$ 得原无功 $Q_1=1600\,\mathrm{var}$。
2. 目标 $\tan\varphi_2=3/4$，故 $Q_2=900\,\mathrm{var}$。电容要提供 $-700\,\mathrm{var}$。
3. 电容电流有效值为 $\omega CU$，故 $Q_C=-\omega CU^2$，解得 $C=700/(100\pi\cdot200^2)\approx55.7\,\mu\mathrm F$。

电源电流从 $1200/(200\times0.6)=10\,\mathrm A$ 降至 $7.5\,\mathrm A$。变小的是电源线上的电流。原负载支路仍流过 $10\,\mathrm A$，若把补偿后的电流拿去算原绕组发热就会出错。

## 自测与拓展

若把上例补偿到功率因数为 1，电容和电源电流各是多少？电容再增大有何后果？

**答案**　需要抵消全部 $1600\,\mathrm{var}$，即 $C\approx127.3\,\mu\mathrm F$，电源电流为 $6\,\mathrm A$。继续增大电容会使总无功转负，电流由滞后变为超前，模又开始增大。接下来可练习把这种功率关系用于[三相电路](three-phase.md)。
