export type ThanksTier = 'prism' | 'gold' | 'silver' | 'special'

export interface ThanksGroup {
  id: ThanksTier
  title: string
  subtitle: string
  names: string[]
}

export const thanksGroups: ThanksGroup[] = [
  {
    id: 'prism',
    title: '炫彩致谢',
    subtitle: '最特别的支持与陪伴',
    names: ['麟瑞Sama']
  },
  {
    id: 'gold',
    title: '金色致谢',
    subtitle: '熠熠生辉的同行者',
    names: [
      'fasfuah',
      'advan10',
      '小晴同学',
      'ShirayukiKanade',
      '神秘人',
      'MCJPG',
      'qingfong1234',
      'Neokoni'
    ]
  },
  {
    id: 'silver',
    title: '银色致谢',
    subtitle: '一路相伴的好伙伴',
    names: [
      'RegadPole',
      'GeekerKuan',
      'whycf',
      'cigcig',
      'suiyue',
      'ecraft',
      'Yiyang',
      'GodReal',
      'Lonely',
      'JIUSHIER',
      '海盐柠檬茶',
      '蓝影Shadow',
      '无名',
      '1412',
      '魈米'
    ]
  },
  {
    id: 'special',
    title: '特别鸣谢',
    subtitle: '每一次相遇都值得铭记',
    names: [
      'Bin_bin',
      'lol',
      'Miaowuji',
      '懒狗阿泽',
      'BreadDog',
      '玄',
      '山石',
      'AKARISE',
      '杨焱ot',
      '星见',
      '天灰灰',
      'Mr.Zhi',
      '凌溯',
      '星雨',
      '茂染',
      '懒懒',
      '渊皓',
      '花花',
      '冷言',
      '流水思绣虎',
      '糕蛋',
      '墨繁',
      '抚晚风',
      '岚恂',
      '子狐',
      '凤梨',
      '小轩',
      '威威',
      '南尘',
      '麦麦',
      '划水',
      '苏希',
      '柒柒',
      '桉桉',
      '嗥狐',
      '翥风',
      '落落',
      '叁叁'
    ]
  }
]

export interface FlatThanksItem {
  name: string
  tier: ThanksTier
}

export const allThanksItems: FlatThanksItem[] = thanksGroups.flatMap((group) =>
  group.names.map((name) => ({ name, tier: group.id }))
)
