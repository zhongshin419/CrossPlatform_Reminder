const ScheduleView = {
    props: ['schedules', 'newTitle', 'newTime'],
    emits: ['update:newTitle', 'update:newTime', 'fetchSchedules', 'addSchedule'],
    template: `
        <div class="flex-1 flex flex-col justify-between pb-6">
            <div>
                <main class="px-6 mt-5">
                    <div class="flex justify-between items-center mb-3">
                        <h2 class="text-base font-bold text-slate-800 tracking-wide">行程動態行事曆</h2>
                        <span @click="$emit('fetchSchedules')" class="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">重新整理</span>
                    </div>

                    <div class="space-y-3 max-h-[30vh] overflow-y-auto pr-1">
                        <div v-for="item in schedules" :key="item.id" 
                             class="schedule-card bg-white border rounded-2xl p-4 shadow-xs flex items-start space-x-4">
                            <div class="card-icon p-2.5 bg-blue-50 text-blue-600 rounded-xl">⏰</div>
                            <div class="flex-1">
                                <h3 class="font-bold text-slate-800 text-sm mb-1">{{ item.title }}</h3>
                                <p class="text-xs text-slate-400 flex items-center"><span>📅</span>&nbsp;{{ item.time }}</p>
                            </div>
                        </div>
                        <div v-if="schedules.length === 0" class="text-center py-10 text-slate-400 text-xs">
                            📭 目前沒有任何行程，快在下方加入一個吧！
                        </div>
                    </div>
                </main>
            </div>

            <footer class="px-6 mt-4">
                <div class="form-container border border-slate-100 rounded-2xl p-4 mb-3 bg-slate-50/50">
                    <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">⚡ 快速加入新行程提醒</h3>
                    <div class="space-y-2">
                        <input type="text" :value="newTitle" @input="$emit('update:newTitle', $event.target.value)" placeholder="要做什麼事？" 
                               class="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
                        <input type="datetime-local" :value="newTime" @input="$emit('update:newTime', $event.target.value)" 
                               class="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-600" />
                    </div>
                </div>

                <button @click="$emit('addSchedule')" class="btn-primary w-full font-bold py-3.5 rounded-2xl shadow-lg flex items-center justify-center space-x-2 text-sm">
                    <span>直接將行程寫入系統</span>
                </button>
            </footer>
        </div>
    `
};