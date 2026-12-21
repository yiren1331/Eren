# 鼓鸣四时 · 乐器音效来源

## 录音与许可

鼓与弓弦音效采用 [Versilian Studios 的 VSCO 2 Community Edition](https://versilian-studios.com/vsco-community/) 中的 23 个 WAV。该版本包含 VSCO 1 打击乐。录音来自 Versilian Studios / Sam Gossner 和 Ivy Audio / Simon Dalzell，原始采样剪辑由 Elan Hickler / Soundemote 完成。

[样本库许可](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/LICENSE)为 CC0 1.0 Universal，另见[发行说明](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Readme.txt)和[原始贡献者名单](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/README.md)。下列链接固定到本次使用的版本。此次制作未采集玩家音频，未使用第三方歌曲。背景音乐《关山晚渡》由 [guanshan.py](guanshan.py) 单独合成。

## 制作与重建

- 二十四节令鼓由大型鼓的五个鼓槌实录和一枚低音鼓实录叠加合成鼓膜、鼓腔与边击声，模拟左右交替、回槌与重击。没有使用节令鼓队的现场录音。
- 倍大提琴采用独奏长弓与短弓采样，重击附带和音。大提琴使用带揉弦的声部录音，连弓留短暂重叠。两件乐器都优先选择最接近目标音高的样本。游戏没有使用名家本人的录音。
- 琵琶为原创拨弦合成，模拟指甲触弦、琴体共振与余弦共鸣。单拨、扫弦、推弦和五指轮奏由 Web Audio 分别调度。
- 在装有 Python 3、NumPy 和 SciPy 的环境中运行 `python make_bank.py` 可重建音色。程序从上面固定的库版本下载音源至 `raw/`，首次构建需要联网。输出 `used.json` 和 `bank.html`，后者对应游戏内嵌的 27 段单声道、24 kHz、16 位小端 PCM。运行游戏时无需联网取样。

## 原始录音

### 鼓

- [EthnicLargeSticks_hit_f_1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/VSCO%201%20Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_f_1.wav)
- [bdrum_f_2.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/VSCO%201%20Percussion/drums/bass/bdrum_f_2.wav)
- [EthnicLargeSticks_hit_f_2.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/VSCO%201%20Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_f_2.wav)
- [EthnicLargeSticks_hit_mf_1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/VSCO%201%20Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_mf_1.wav)
- [EthnicLargeSticks_hit_mf_2.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/VSCO%201%20Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_mf_2.wav)
- [EthnicLargeSticks_hit_fff_1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/VSCO%201%20Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_fff_1.wav)

### 倍大提琴

- [BKCtbss_SusNV_E0_v3_rr1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Contrabass/SusNV/BKCtbss_SusNV_E0_v3_rr1.wav)
- [BKCtbss_Spic_E0_v3_rr1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Contrabass/Spic/BKCtbss_Spic_E0_v3_rr1.wav)
- [BKCtbss_SusNV_A#0_v3_rr1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Contrabass/SusNV/BKCtbss_SusNV_A%230_v3_rr1.wav)
- [BKCtbss_SusNV_C1_v3_rr1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Contrabass/SusNV/BKCtbss_SusNV_C1_v3_rr1.wav)
- [BKCtbss_Spic_C1_v3_rr1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Contrabass/Spic/BKCtbss_Spic_C1_v3_rr1.wav)
- [BKCtbss_SusNV_D1_v3_rr1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Contrabass/SusNV/BKCtbss_SusNV_D1_v3_rr1.wav)
- [BKCtbss_Spic_D1_v3_rr1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Contrabass/Spic/BKCtbss_Spic_D1_v3_rr1.wav)
- [BKCtbss_SusNV_F#1_v3_rr1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Contrabass/SusNV/BKCtbss_SusNV_F%231_v3_rr1.wav)
- [BKCtbss_SusNV_A1_v3_rr1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Contrabass/SusNV/BKCtbss_SusNV_A1_v3_rr1.wav)
- [BKCtbss_SusNV_C#2_v3_rr1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Solo%20Contrabass/SusNV/BKCtbss_SusNV_C%232_v3_rr1.wav)

### 大提琴

- [susvib_G1_v3_1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/susvib/susvib_G1_v3_1.wav)
- [susvib_D2_v3_1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/susvib/susvib_D2_v3_1.wav)
- [susvib_F2_v3_1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/susvib/susvib_F2_v3_1.wav)
- [susvib_A2_v3_1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/susvib/susvib_A2_v3_1.wav)
- [susvib_C3_v3_1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/susvib/susvib_C3_v3_1.wav)
- [susvib_E3_v3_1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/susvib/susvib_E3_v3_1.wav)
- [susvib_G3_v3_1.wav](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Strings/Cello%20Section/susvib/susvib_G3_v3_1.wav)

