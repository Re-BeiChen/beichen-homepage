import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'

const BIRTH_YEAR = 2009
const BIRTH_MONTH = 3
const BIRTH_DAY = 14

function getShanghaiDateParts() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date())
  const year = Number(parts.find((p) => p.type === 'year')?.value)
  const month = Number(parts.find((p) => p.type === 'month')?.value)
  const day = Number(parts.find((p) => p.type === 'day')?.value)
  return { year, month, day }
}

const age = ref(0)
const isActualBirthday = ref(false)

export function refreshBirthdayInfo() {
  const { year, month, day } = getShanghaiDateParts()
  const passedBirthday = month > BIRTH_MONTH || (month === BIRTH_MONTH && day >= BIRTH_DAY)
  age.value = year - BIRTH_YEAR - (passedBirthday ? 0 : 1)
  isActualBirthday.value = month === BIRTH_MONTH && day === BIRTH_DAY
}

refreshBirthdayInfo()

export function useBirthday() {
  const route = useRoute()
  const isBirthday = computed(() => isActualBirthday.value || route.query.birthday === '1')
  return {
    age,
    isActualBirthday,
    isBirthday,
    refreshBirthdayInfo
  }
}
