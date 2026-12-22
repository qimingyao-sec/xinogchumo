/* ============ 熊出没主题站 · 交互脚本 ============ */
(function(){
    // ---------- 评论区（localStorage 本地保存） ----------
    var KEY = 'xcm_comments';
    var form = document.getElementById('commentForm');
    var nameInput = document.getElementById('commentName');
    var textInput = document.getElementById('commentText');
    var list = document.getElementById('commentList');

    function load(){
        try { return JSON.parse(localStorage.getItem(KEY)) || []; }
        catch(e){ return []; }
    }
    function save(data){
        try { localStorage.setItem(KEY, JSON.stringify(data)); } catch(e){}
    }
    function render(){
        if(!list) return;
        var data = load();
        if(data.length === 0){
            list.innerHTML = '<p class="comment-empty">还没有评论，来说两句吧～</p>';
            return;
        }
        list.innerHTML = '';
        data.forEach(function(c){
            var item = document.createElement('div');
            item.className = 'comment-item';
            var meta = document.createElement('div');
            meta.className = 'comment-meta';
            var name = document.createElement('span');
            name.className = 'comment-name';
            name.textContent = c.name;
            var time = document.createElement('span');
            time.textContent = '  ' + c.time;
            meta.appendChild(name);
            meta.appendChild(time);
            var text = document.createElement('div');
            text.className = 'comment-text';
            text.textContent = c.text;
            item.appendChild(meta);
            item.appendChild(text);
            list.appendChild(item);
        });
    }
    if(form){
        form.addEventListener('submit', function(e){
            e.preventDefault();
            var name = nameInput.value.trim();
            var text = textInput.value.trim();
            if(!name || !text) return;
            var data = load();
            data.unshift({ name:name, text:text, time:new Date().toLocaleString('zh-CN') });
            save(data);
            textInput.value = '';
            render();
        });
        render();
    }

    // ---------- 站内搜索（按 data-key 匹配当前页内容） ----------
    var searchForm = document.getElementById('searchForm');
    var searchInput = document.getElementById('searchInput');
    var tip = document.getElementById('searchTip');
    if(searchForm){
        searchForm.addEventListener('submit', function(e){
            e.preventDefault();
            var kw = (searchInput.value || '').trim().toLowerCase();
            var items = document.querySelectorAll('[data-key]');
            var hit = 0;
            items.forEach(function(el){
                var key = (el.getAttribute('data-key') || '').toLowerCase();
                var show = !kw || key.indexOf(kw) !== -1;
                el.style.display = show ? '' : 'none';
                if(show && kw) hit++;
            });
            if(tip){
                tip.textContent = kw ? ('找到 ' + hit + ' 条与「' + searchInput.value.trim() + '」相关的内容') : '';
            }
        });
    }

    // ---------- 注册 / 登入（本地演示，数据存于浏览器 localStorage） ----------
    var USERS_KEY = 'xcm_users';
    var AUTH_KEY = 'xcm_current_user';

    function readUsers(){
        try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
        catch(e){ return []; }
    }
    function writeUsers(users){
        try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch(e){}
    }

    var regForm = document.getElementById('registerForm');
    if(regForm){
        regForm.addEventListener('submit', function(e){
            e.preventDefault();
            var u = document.getElementById('regUser').value.trim();
            var p = document.getElementById('regPass').value;
            var p2 = document.getElementById('regPass2').value;
            var msg = document.getElementById('regMsg');
            if(!u || !p){ msg.textContent = '请填写用户名和密码'; return; }
            if(p !== p2){ msg.textContent = '两次输入的密码不一致'; return; }
            var users = readUsers();
            for(var i = 0; i < users.length; i++){
                if(users[i].u === u){ msg.textContent = '该用户名已存在'; return; }
            }
            users.push({ u:u, p:p });
            writeUsers(users);
            msg.style.color = '#2f6b3a';
            msg.textContent = '注册成功，正在跳转到登入页…';
            setTimeout(function(){ location.href = 'login.html'; }, 600);
        });
    }

    var loginForm = document.getElementById('loginForm');
    if(loginForm){
        loginForm.addEventListener('submit', function(e){
            e.preventDefault();
            var u = document.getElementById('loginUser').value.trim();
            var p = document.getElementById('loginPass').value;
            var msg = document.getElementById('loginMsg');
            var users = readUsers();
            var ok = false;
            for(var i = 0; i < users.length; i++){
                if(users[i].u === u && users[i].p === p){ ok = true; break; }
            }
            if(!ok){ msg.textContent = '用户名或密码错误'; return; }
            try { localStorage.setItem(AUTH_KEY, u); } catch(e){}
            location.href = 'index.html';
        });
    }

    // 顶部入口：已登入时显示用户名，点击退出
    var authLink = document.querySelector('.login-link a');
    if(authLink){
        var cur = null;
        try { cur = localStorage.getItem(AUTH_KEY); } catch(e){}
        if(cur){
            authLink.textContent = '你好，' + cur + '（退出）';
            authLink.href = '#';
            authLink.title = '点击退出登入';
            authLink.addEventListener('click', function(e){
                e.preventDefault();
                try { localStorage.removeItem(AUTH_KEY); } catch(e){}
                location.reload();
            });
        }
    }
})();
