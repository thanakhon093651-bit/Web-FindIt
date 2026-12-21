// ===================================
// 1. บัญชีจำลอง
// ===================================

const DEMO_ADMIN = {
    email:'admin@findit.com',
    password:'FindItAdmin123',
    name:'Administrator',
    role:'admin'
};

const DEMO_USER = {
    email:'user@findit.com',
    password:'User123456',
    name:'Demo User',
    role:'user'
};

let users = JSON.parse(localStorage.getItem('finditUsers') || '{}');

// สร้างบัญชีตัวอย่างให้อัตโนมัติ
users[DEMO_ADMIN.email] = DEMO_ADMIN;
users[DEMO_USER.email] = DEMO_USER;

localStorage.setItem('finditUsers',JSON.stringify(users));

let currentUser = null;
let isRegister = false;
let selectedImage = '';

let items = JSON.parse(localStorage.getItem('finditItems') || '[]');

// ===================================
// 2. ระบบสมัครสมาชิก / เข้าสู่ระบบ
// ===================================

function toggleRegister() {

    isRegister = !isRegister;

    document.getElementById('registerName').style.display =
        isRegister ? 'block' : 'none';

    document.getElementById('loginTitle').textContent =
        isRegister ? 'สมัครสมาชิก' : 'ยินดีต้อนรับ!';

    document.getElementById('loginSubtitle').textContent =
        isRegister ? 'สร้างบัญชี FindIt ของคุณ' :
        'เข้าสู่ระบบเพื่อใช้งาน FindIt';

    document.getElementById('loginButton').textContent =
        isRegister ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ';

    document.getElementById('switchLogin').textContent =
        isRegister ? 'มีบัญชีแล้ว? เข้าสู่ระบบ' :
        'ยังไม่มีบัญชี? สมัครสมาชิก';

}

function handleLogin() {

    let email = document.getElementById('loginEmail').value.trim().toLowerCase();
    let password = document.getElementById('loginPassword').value;
    let name = document.getElementById('registerName').value.trim();

    if(!email || !password) {
        alert('กรุณากรอกอีเมลและรหัสผ่าน');
        return;
    }

    if(password.length < 6) {
        alert('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
        return;
    }

    users = JSON.parse(localStorage.getItem('finditUsers') || '{}');

    if(isRegister) {

        if(!name) {
            alert('กรุณากรอกชื่อผู้ใช้งาน');
            return;
        }

        if(users[email]) {
            alert('อีเมลนี้มีบัญชีแล้ว');
            return;
        }

        users[email] = {
            email:email,
            password:password,
            name:name,
            role:'user'
        };

        localStorage.setItem('finditUsers',JSON.stringify(users));

        alert('สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ');

        toggleRegister();

        document.getElementById('loginEmail').value = email;
        document.getElementById('loginPassword').value = '';

        return;
    }

    let account = users[email];

    if(!account || account.password !== password) {
        alert('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
        return;
    }

    currentUser = {
        email:account.email,
        name:account.name,
        role:account.role
    };

    sessionStorage.setItem('finditSession',JSON.stringify(currentUser));

    enterWebsite();

    alert('เข้าสู่ระบบสำเร็จ!');
}

// ===================================
// 3. เข้าสู่เว็บไซต์
// ===================================

function enterWebsite() {

    if(!currentUser) return;

    document.getElementById('loginScreen').style.display = 'none';

    document.getElementById('headerName').textContent = currentUser.name;
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;

    document.getElementById('username').value = currentUser.name;
    document.getElementById('userEmail').value = currentUser.email;

    let adminNav = document.getElementById('adminNav');

    adminNav.style.display =
        currentUser.role === 'admin' ? 'block' : 'none';

    if(currentUser.role === 'admin') {
        showPage('admin',adminNav);
        loadAdmin();
    } else {
        showPage('home',document.querySelector('.sidebar .nav-btn'));
    }

    showItems();

}

// ===================================
// 4. ออกจากระบบ
// ===================================

function logout() {

    if(!confirm('ต้องการออกจากระบบหรือไม่?')) return;

    sessionStorage.removeItem('finditSession');

    currentUser = null;

    document.getElementById('loginScreen').style.display = 'flex';

    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';

}

// ===================================
// 5. เปลี่ยนหน้า
// ===================================

function showPage(pageId,button) {

    if(pageId === 'admin' &&
       (!currentUser || currentUser.role !== 'admin')) {
        alert('คุณไม่มีสิทธิ์เข้าถึงหน้านี้');
        return;
    }

    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    document.getElementById(pageId).classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    if(button) button.classList.add('active');

    if(pageId === 'admin') loadAdmin();

}

function openPost() {
    showPage('post',document.querySelectorAll('.nav-btn')[1]);
}

// ===================================
// 6. บันทึกโปรไฟล์
// ===================================

function saveProfile() {

    let name = document.getElementById('username').value.trim();

    if(!name) {
        alert('กรุณากรอกชื่อ');
        return;
    }

    users = JSON.parse(localStorage.getItem('finditUsers') || '{}');

    if(!users[currentUser.email]) return;

    users[currentUser.email].name = name;

    localStorage.setItem('finditUsers',JSON.stringify(users));

    currentUser.name = name;

    sessionStorage.setItem('finditSession',JSON.stringify(currentUser));

    enterWebsite();

    alert('บันทึกข้อมูลสำเร็จ!');

}

// ===================================
// 7. เลือกรูปภาพ
// ===================================

function previewImage(event) {

    let file = event.target.files[0];

    if(!file) return;

    if(!file.type.startsWith('image/')) {
        alert('กรุณาเลือกไฟล์รูปภาพ');
        event.target.value = '';
        return;
    }

    if(file.size > 8 * 1024 * 1024) {
        alert('รูปภาพต้องมีขนาดไม่เกิน 8 MB');
        event.target.value = '';
        return;
    }

    let reader = new FileReader();

    reader.onload = function(e) {

        let img = new Image();

        img.onload = function() {

            let canvas = document.createElement('canvas');

            let scale = Math.min(1,1000 / Math.max(img.width,img.height));

            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);

            canvas.getContext('2d').drawImage(
                img,0,0,canvas.width,canvas.height
            );

            selectedImage = canvas.toDataURL('image/jpeg',0.7);

            let preview = document.getElementById('imagePreview');

            preview.src = selectedImage;
            preview.style.display = 'block';

        };

        img.src = e.target.result;

    };

    reader.readAsDataURL(file);

}

// ===================================
// 8. เพิ่มประกาศ
// ===================================

function addItem() {

    if(!currentUser) return;

    let type = document.getElementById('itemType').value;
    let name = document.getElementById('itemName').value.trim();
    let place = document.getElementById('itemPlace').value.trim();
    let date = document.getElementById('itemDate').value;
    let detail = document.getElementById('itemDetail').value.trim();

    if(!name || !place || !date) {
        alert('กรุณากรอกข้อมูลที่จำเป็นให้ครบ');
        return;
    }

    let item = {
        id:Date.now(),
        type:type,
        name:name,
        place:place,
        date:date,
        detail:detail,
        image:selectedImage,
        owner:currentUser.name,
        email:currentUser.email
    };

    items.unshift(item);

    if(!saveItems()) {
        items.shift();
        return;
    }

    alert('โพสต์ประกาศสำเร็จ! 🎉');

    document.getElementById('itemName').value = '';
    document.getElementById('itemPlace').value = '';
    document.getElementById('itemDate').value = '';
    document.getElementById('itemDetail').value = '';
    document.getElementById('itemImage').value = '';

    selectedImage = '';
    document.getElementById('imagePreview').style.display = 'none';

    addNotification('คุณได้เพิ่มประกาศ '+name+' สำเร็จ');

    showItems();

    showPage('home',document.querySelector('.sidebar .nav-btn'));

}

function saveItems() {

    try {
        localStorage.setItem('finditItems',JSON.stringify(items));
        return true;
    } catch(error) {
        alert('พื้นที่จัดเก็บข้อมูลไม่เพียงพอ กรุณาลดขนาดรูปภาพ');
        return false;
    }

}

// ===================================
// 9. แสดงประกาศ
// ===================================

function escapeHTML(value) {

    return String(value ?? '').replace(/[&<>"']/g,c => ({
        '&':'&amp;',
        '<':'&lt;',
        '>':'&gt;',
        '"':'&quot;',
        "'":'&#39;'
    })[c]);

}

function createCard(item) {

    let statusClass = item.type === 'ของหาย' ? '' : 'found';

    let image = item.image
        ? `<img class="card-img" src="${item.image}" alt="รูปสิ่งของ">`
        : `<div class="card-placeholder">📦</div>`;

    return `
    <div class="card">

        ${image}

        <div class="card-info">

            <span class="status ${statusClass}">
                ${escapeHTML(item.type)}
            </span>

            <h3>${escapeHTML(item.name)}</h3>

            <p>📍 ${escapeHTML(item.place)}</p>
            <p>📅 ${escapeHTML(item.date)}</p>
            <p>👤 ${escapeHTML(item.owner)}</p>

            <button class="detail-btn"
            onclick="showDetail(${Number(item.id)})">
                ดูรายละเอียด
            </button>

        </div>
    </div>
    `;
}

function showItems() {

    let box = document.getElementById('allItems');

    box.innerHTML = items.length
        ? items.map(createCard).join('')
        : '<div class="empty" style="grid-column:1/-1">📦<br>ยังไม่มีประกาศ</div>';

    document.getElementById('totalCount').textContent = items.length;

    document.getElementById('lostCount').textContent =
        items.filter(i => i.type === 'ของหาย').length;

    document.getElementById('foundCount').textContent =
        items.filter(i => i.type === 'ของที่พบ').length;

}

// ===================================
// 10. ดูรายละเอียด
// ===================================

function showDetail(id) {

    let item = items.find(i => i.id === id);

    if(!item) return;

    let message =
        'ชื่อ: '+item.name+
        '\nประเภท: '+item.type+
        '\nสถานที่: '+item.place+
        '\nวันที่: '+item.date+
        '\nรายละเอียด: '+item.detail+
        '\nผู้ประกาศ: '+item.owner;

    alert(message);

}

// ===================================
// 11. ค้นหาสิ่งของ
// ===================================

function searchItem() {

    let keyword = document.getElementById('searchInput').value;

    document.getElementById('searchInput2').value = keyword;

    showPage('search',document.querySelectorAll('.nav-btn')[2]);

    searchItem2();

}

function searchItem2() {

    let keyword = document.getElementById('searchInput2')
        .value.toLowerCase().trim();

    let result = document.getElementById('searchResult');

    if(!keyword) {
        result.innerHTML = '<div class="empty">กรุณากรอกคำค้นหา</div>';
        return;
    }

    let found = items.filter(item =>
        item.name.toLowerCase().includes(keyword) ||
        item.place.toLowerCase().includes(keyword)
    );

    result.innerHTML = found.length
        ? `<div class="cards">${found.map(createCard).join('')}</div>`
        : '<div class="empty">🔍 ไม่พบสิ่งของที่ค้นหา</div>';

}

// ===================================
// 12. ระบบแจ้งเตือน
// ===================================

function addNotification(message) {

    let list = document.getElementById('notificationList');

    if(list.querySelector('.empty')) list.innerHTML = '';

    let box = document.createElement('div');
    box.className = 'notification';

    let icon = document.createElement('div');
    icon.className = 'notification-icon';
    icon.textContent = '📢';

    let content = document.createElement('div');

    let title = document.createElement('h3');
    title.textContent = 'ประกาศใหม่';

    let detail = document.createElement('p');
    detail.textContent = message;

    content.append(title,detail);
    box.append(icon,content);
    list.prepend(box);

}

// ===================================
// 13. ระบบ Admin
// ===================================

function loadAdmin() {

    if(!currentUser || currentUser.role !== 'admin') return;

    document.getElementById('adminTotal').textContent = items.length;

    document.getElementById('adminLost').textContent =
        items.filter(i => i.type === 'ของหาย').length;

    document.getElementById('adminFound').textContent =
        items.filter(i => i.type === 'ของที่พบ').length;

    let box = document.getElementById('adminItems');

    if(items.length === 0) {
        box.innerHTML = '<div class="empty">ยังไม่มีประกาศ</div>';
        return;
    }

    box.innerHTML = items.map(item => `

        <div class="notification">

            <div style="flex:1;min-width:0">

                <h3>${escapeHTML(item.name)}</h3>

                <p>ประเภท: ${escapeHTML(item.type)}</p>
                <p>สถานที่: ${escapeHTML(item.place)}</p>
                <p>ผู้ประกาศ: ${escapeHTML(item.owner)}</p>

            </div>

            <button class="primary-btn"
            style="background:#e85d78;margin:0"
            onclick="deleteAnnouncement(${Number(item.id)})">
                🗑️ ลบ
            </button>

        </div>

    `).join('');

}

// ลบประกาศ เฉพาะ Admin

function deleteAnnouncement(id) {

    if(!currentUser || currentUser.role !== 'admin') {
        alert('คุณไม่มีสิทธิ์ลบประกาศ');
        return;
    }

    if(!confirm('ยืนยันการลบประกาศนี้หรือไม่?')) return;

    let oldItems = items;

    items = items.filter(i => i.id !== id);

    if(!saveItems()) {
        items = oldItems;
        return;
    }

    showItems();
    loadAdmin();

    alert('ลบประกาศสำเร็จ');

}

// ===================================
// 14. เริ่มต้นเว็บไซต์
// ===================================

let savedSession = sessionStorage.getItem('finditSession');

if(savedSession) {

    try {

        let session = JSON.parse(savedSession);

        let storedUsers = JSON.parse(
            localStorage.getItem('finditUsers') || '{}'
        );

        let account = storedUsers[session.email];

        // ตรวจสอบบัญชีจากข้อมูลที่เก็บไว้ใหม่
        if(account && account.role === session.role) {

            currentUser = {
                email:account.email,
                name:account.name,
                role:account.role
            };

            enterWebsite();

        } else {
            sessionStorage.removeItem('finditSession');
        }

    } catch(error) {
        sessionStorage.removeItem('finditSession');
    }

}

showItems();
