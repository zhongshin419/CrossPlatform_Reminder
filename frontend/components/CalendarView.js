const CalendarView = {
    props: ['currentYear', 'currentMonth', 'calendarBlanks', 'calendarDays', 'calendarNextBlanks'],
    emits: ['prevMonth', 'nextMonth', 'selectDay', 'connectThirdParty'],
    methods: {
        isToday(day) {
            return this.currentYear === 2026 && this.currentMonth === 5 && day === 4; // 2026-06-04 高亮
        }
    },
    template: `
        <div>
            <section class="px-6 mt-4">
                <div class="bg-slate-50 border border-slate-100 rounded-2xl p-4 shadow-sm">
                    <div class="flex justify-between items-center mb-3 px-1">
                        <span class="text-base font-bold text-slate-800">{{ currentYear }}年{{ currentMonth + 1 }}月</span>
                        <div class="flex space-x-4 text-slate-500 text-sm font-bold">
                            <span @click="$emit('prevMonth')" class="cursor-pointer hover:text-blue-600 select-none">&lt;</span>
                            <span @click="$emit('nextMonth')" class="cursor-pointer hover:text-blue-600 select-none">&gt;</span>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-7 text-center text-xs font-semibold text-slate-400 mb-2">
                        <span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span>
                    </div>
                    
                    <div class="grid grid-cols-7 text-center text-sm font-medium gap-y-2 items-center">
                        <span v-for="blank in calendarBlanks" :key="'blank-'+blank" class="text-slate-300">{{ blank }}</span>
                        
                        <div v-for="day in calendarDays" :key="'day-'+day" class="flex items-center justify-center h-7">
                            <span v-if="isToday(day)" class="flex items-center justify-center w-7 h-7 bg-blue-600 text-white rounded-full font-bold shadow-sm cursor-pointer">
                                {{ day }}
                            </span>
                            <span v-else @click="$emit('selectDay', day)" class="cursor-pointer hover:text-blue-600 w-7 h-7 flex items-center justify-center rounded-full hover:bg-slate-200">
                                {{ day }}
                            </span>
                        </div>

                        <span v-for="nextBlank in calendarNextBlanks" :key="'next-'+nextBlank" class="text-slate-300">{{ nextBlank }}</span>
                    </div>
                </div>
            </section>

            <section class="px-6 mt-4">
                <div class="border border-slate-100 rounded-2xl p-3 flex justify-around items-center bg-blue-50/50">
                    <span class="text-xs font-bold text-slate-500">外部連線：</span>
                    <button @click="$emit('connectThirdParty', 'Google')" class="text-xs bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-xs font-medium hover:bg-slate-50">
                        🔗 綁定 Google
                    </button>
                    <button @click="$emit('connectThirdParty', 'Apple')" class="text-xs bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-xs font-medium hover:bg-slate-50">
                        🔗 綁定 Apple
                    </button>
                </div>
            </section>
        </div>
    `
};