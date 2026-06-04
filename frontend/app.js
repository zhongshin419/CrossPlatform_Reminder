const { createApp, ref, computed, nextTick } = Vue;

const app = createApp({
    setup() {
        const isLoggedIn = ref(false);
        const isRegisterMode = ref(false);
        const email = ref('');
        const password = ref('');
        const currentUser = ref(null);
        const schedules = ref([]);
        const newTitle = ref('');
        const newTime = ref('');

        const today = new Date();
        const currentYear = ref(today.getFullYear());
        const currentMonth = ref(today.getMonth());

        const calendarDays = computed(() => new Date(currentYear.value, currentMonth.value + 1, 0).getDate());
        const calendarBlanks = computed(() => {
            const firstDayOfWeek = new Date(currentYear.value, currentMonth.value, 1).getDay();
            const prevMonthLastDay = new Date(currentYear.value, currentMonth.value, 0).getDate();
            let blanks = [];
            for (let i = firstDayOfWeek - 1; i >= 0; i--) blanks.push(prevMonthLastDay - i);
            return blanks;
        });
        const calendarNextBlanks = computed(() => {
            const totalSlots = calendarBlanks.value.length + calendarDays.value;
            const rem = totalSlots % 7;
            if (rem === 0) return [];
            let nextBlanks = [];
            for (let i = 1; i <= (7 - rem); i++) nextBlanks.push(i);
            return nextBlanks;
        });

        const prevMonth = () => {
            if (currentMonth.value === 0) { currentMonth.value = 11; currentYear.value--; }
            else { currentMonth.value--; }
        };
        const nextMonth = () => {
            if (currentMonth.value === 11) { currentMonth.value = 0; currentYear.value++; }
            else { currentMonth.value++; }
        };
        const selectCalendarDay = (day) => {
            const monthStr = String(currentMonth.value + 1).padStart(2, '0');
            const dayStr = String(day).padStart(2, '0');
            newTime.value = `${currentYear.value}-${monthStr}-${dayStr}T12:00`;
        };

        const initGoogleButton = () => {
            nextTick(() => {
                const btnContainer = document.getElementById('googleBtn');
                if (!btnContainer) return;
                if (typeof google !== 'undefined') {
                    google.accounts.id.initialize({
                        client_id: "1008627192634-9nmr9dfu7da9m88kh287f3kl689g281k.apps.googleusercontent.com",
                        callback: handleGoogleCredentialResponse
                    });
                    google.accounts.id.renderButton(btnContainer, { theme: "outline", size: "large", width: 280, text: "signin_with" });
                }
            });
        };

        const handleGoogleCredentialResponse = async (response) => {
            try {
                const res = await fetch('http://localhost:3000/api/google-login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token: response.credential })
                });
                const data = await res.json();
                if (res.ok) {
                    alert(`🎯 ${data.message}`);
                    currentUser.value = data.user;
                    isLoggedIn.value = true;
                    fetchSchedules();
                } else { alert(data.message); }
            } catch (error) { alert('Google 外部登入連線失敗！'); }
        };

        const handleRegister = async () => {
            if (!email.value.trim() || !password.value.trim()) { alert('請完整填寫 Email 帳號與密碼！'); return; }
            try {
                const response = await fetch('http://localhost:3000/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: email.value, password: password.value })
                });
                const data = await response.json();
                alert(data.message);
                if (response.ok) { isRegisterMode.value = false; password.value = ''; initGoogleButton(); }
            } catch (error) { alert('註冊連線失敗！'); }
        };

        const handleLogin = async () => {
            if (!email.value.trim() || !password.value.trim()) { alert('請輸入 Email 帳號和密碼！'); return; }
            try {
                const response = await fetch('http://localhost:3000/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: email.value, password: password.value })
                });
                const data = await response.json();
                if (!response.ok) { alert(data.message); return; }
                currentUser.value = data.user;
                isLoggedIn.value = true;
                password.value = '';
                fetchSchedules();
            } catch (error) { alert('登入失敗，請確認後端伺服器！'); }
        };

        const fetchSchedules = async () => {
            if (!currentUser.value) return;
            try {
                const response = await fetch(`http://localhost:3000/api/schedules?userId=${currentUser.value.id}`);
                schedules.value = await response.json();
            } catch (error) { console.error('抓取行程失敗：', error); }
        };

        const addSchedule = async () => {
            if (!newTitle.value.trim() || !newTime.value) { alert('請填寫行程內容與時間！'); return; }
            try {
                const response = await fetch('http://localhost:3000/api/schedules', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: currentUser.value.id, title: newTitle.value, time: newTime.value.replace('T', ' ') })
                });
                if (response.ok) {
                    alert('🟢 行程已安全儲存至您的雲端帳號！');
                    newTitle.value = ''; newTime.value = ''; fetchSchedules();
                }
            } catch (error) { alert('行程儲存失敗！'); }
        };

        const connectThirdParty = async (provider) => {
            if (provider !== 'Google') {
                alert(`🔗 系統提示：目前優先對接支援 Google 日曆同步，${provider} Calendar 功能正積極對接中！`);
                return;
            }
            if (!currentUser.value) return;
            try {
                const response = await fetch('http://localhost:3000/api/integrations/import-google', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: currentUser.value.id })
                });
                const data = await response.json();
                if (response.ok) {
                    alert(`🎉 ${data.message}`);
                    fetchSchedules();
                } else { alert(data.message); }
            } catch (error) { alert('無法連線到後端同步伺服器。'); }
        };

        const handleLogout = () => {
            isLoggedIn.value = false; currentUser.value = null; email.value = ''; schedules.value = [];
            nextTick(() => { initGoogleButton(); });
        };

        Vue.watch(isRegisterMode, (newVal) => {
            if (!newVal) { nextTick(() => { initGoogleButton(); }); }
        });

        setTimeout(() => { initGoogleButton(); }, 300);

        return {
            isLoggedIn, isRegisterMode, email, password, currentUser, schedules, newTitle, newTime,
            handleRegister, handleLogin, handleLogout, addSchedule, fetchSchedules, connectThirdParty,
            currentYear, currentMonth, calendarDays, calendarBlanks, calendarNextBlanks,
            prevMonth, nextMonth, selectCalendarDay
        };
    }
});

app.component('auth-view', AuthView);
app.component('calendar-view', CalendarView);
app.component('schedule-view', ScheduleView);
app.mount('#app');