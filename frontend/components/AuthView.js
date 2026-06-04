const AuthView = {
    props: ['isRegisterMode', 'email', 'password'],
    emits: ['update:isRegisterMode', 'update:email', 'update:password', 'login', 'register'],
    template: `
        <div class="flex-1 flex flex-col justify-center px-8 py-12">
            <div class="text-center mb-6">
                <div class="login-logo mx-auto flex items-center justify-center text-3xl shadow-lg mb-4">📅</div>
                <h1 class="text-2xl font-bold text-slate-900 tracking-tight">智慧行程秘書</h1>
                <p class="text-sm text-slate-400 mt-2">{{ isRegisterMode ? '請使用電子郵件建立專屬帳號' : '請輸入雲端 Email 帳號密碼' }}</p>
            </div>

            <div class="space-y-4">
                <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">電子郵件 (Email)</label>
                    <input type="email" :value="email" @input="$emit('update:email', $event.target.value)" placeholder="example@gmail.com" 
                           class="input-field w-full px-4 py-3 border border-slate-200 rounded-xl text-sm" />
                </div>
                <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">安全密碼</label>
                    <input type="password" :value="password" @input="$emit('update:password', $event.target.value)" placeholder="請輸入密碼" 
                           class="input-field w-full px-4 py-3 border border-slate-200 rounded-xl text-sm" />
                </div>
                
                <button v-if="!isRegisterMode" @click="$emit('login')" class="btn-primary w-full font-bold py-3.5 shadow-lg text-sm mt-2">
                    登入
                </button>
                <button v-else @click="$emit('register')" class="btn-secondary w-full bg-slate-800 text-white font-bold py-3.5 rounded-xl shadow-lg text-sm mt-2 hover:bg-slate-700">
                    完成 Email 註冊
                </button>

                <div v-if="!isRegisterMode" class="space-y-4">
                    <div class="flex items-center my-4">
                        <div class="flex-1 border-t border-slate-200"></div>
                        <span class="px-3 text-xs text-slate-400 font-medium">或使用外部帳號</span>
                        <div class="flex-1 border-t border-slate-200"></div>
                    </div>
                    <div class="flex justify-center">
                        <div id="googleBtn"></div>
                    </div>
                </div>

                <div class="text-center mt-4">
                    <button @click="$emit('update:isRegisterMode', !isRegisterMode)" class="text-xs font-semibold text-blue-600 hover:underline">
                        {{ isRegisterMode ? '已經有帳號了？點此登入' : '還沒有帳號？點此以 Email 註冊一個' }}
                    </button>
                </div>
            </div>
        </div>
    `
};