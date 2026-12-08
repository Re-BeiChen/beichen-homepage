export interface MusicTrack {
  id: string
  title: string
  artist: string
  audio: string
  lyric?: string
}

const makeTrack = (id: string, filename: string, title: string, artist: string): MusicTrack => ({
  id,
  title,
  artist,
  audio: `/music/${encodeURIComponent(filename)}.flac`,
  lyric: `/music/${encodeURIComponent(filename)}.ttml`
})

export const musicTracks: MusicTrack[] = [
  makeTrack('xiaoban', '小半 - 陈粒', '小半', '陈粒'),
  makeTrack('bakamitai', 'バカみたいに - 柿崎ユウタ', 'バカみたいに', '柿崎ユウタ'),
  makeTrack('tsuki', '月が綺麗ねと言われたい！ - 柿崎ユウタ', '月が綺麗ねと言われたい！', '柿崎ユウタ'),
  makeTrack('sweet-dreams', 'Sweet Dreams - Breathe Carolina Dropgun Kaleena Zanders', 'Sweet Dreams', 'Breathe Carolina / Dropgun / Kaleena Zanders'),
  makeTrack('bangyou', '「邦友的酒(DJ版)」梦的结唱halo - 活跃黑江乐', '「邦友的酒(DJ版)」梦的结唱halo', '活跃黑江乐')
]

export const birthdayTrack: MusicTrack = {
  id: 'birthday-hidden',
  title: '生日快乐',
  artist: 'Happy Birthday',
  audio: `/music/hidden/${encodeURIComponent('生日快乐 - 网易云音乐')}.mp3`,
  lyric: `/music/hidden/${encodeURIComponent('生日快乐 - 网易云音乐')}.ttml`
}
