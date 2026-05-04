const STORAGE_KEYS = {
    PETS: 'petMemory_pets',
    RECORDS: 'petMemory_records',
    COLLECTIONS: 'petMemory_collections',
    EXPENSES: 'petMemory_expenses'
};

const USER_MOODS = [
    { value: 'happy', label: '😊 开心' },
    { value: 'blessed', label: '🥰 幸福' },
    { value: 'sad', label: '😢 难过' },
    { value: 'angry', label: '😤 生气' },
    { value: 'anxious', label: '😰 焦虑' },
    { value: 'thoughtful', label: '🤔 思考' }
];

const PET_MOODS = [
    { value: 'happy', label: '🐕 开心' },
    { value: 'sleepy', label: '🐈 犯困' },
    { value: 'excited', label: '🐾 兴奋' },
    { value: 'resting', label: '💤 休息' },
    { value: 'curious', label: '🤔 好奇' },
    { value: 'grumpy', label: '😾 不满' }
];

const STICKERS = ['🎀', '🎈', '🌟', '💖', '🎉', '✨', '🌈', '🦋', '🍪', '🎁'];

const EXPENSE_CATEGORIES = [
    { value: 'food', label: '饮食', icon: '🍖' },
    { value: 'medical', label: '医疗', icon: '💊' },
    { value: 'entertainment', label: '娱乐', icon: '🎾' },
    { value: 'other', label: '其他', icon: '📦' }
];

let state = {
    currentPage: 'home',
    currentPetId: null,
    currentCollectionId: null,
    filterPetId: '',
    filterDate: '',
    editingRecord: null
};

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

function setData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getPets() {
    return getData(STORAGE_KEYS.PETS);
}

function getRecords() {
    return getData(STORAGE_KEYS.RECORDS);
}

function getCollections() {
    return getData(STORAGE_KEYS.COLLECTIONS);
}

function getExpenses() {
    return getData(STORAGE_KEYS.EXPENSES);
}

function calculateAge(birthday) {
    if (!birthday) return '';
    const birth = new Date(birthday);
    const now = new Date();
    const years = now.getFullYear() - birth.getFullYear();
    const months = now.getMonth() - birth.getMonth();
    let age = '';
    if (years > 0) age += `${years}岁`;
    if (months > 0 || years > 0) {
        const totalMonths = years * 12 + months;
        if (totalMonths < 12) {
            age = `${totalMonths}个月`;
        }
    }
    return age;
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return '今天';
    if (days === 1) return '昨天';
    if (days < 7) return `${days}天前`;

    return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function formatDateTime(timestamp) {
    const date = new Date(timestamp);
    return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.style.display = 'block';
    setTimeout(() => {
        toast.style.display = 'none';
    }, 2000);
}

function switchPage(page) {
    state.currentPage = page;
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    document.getElementById(`${page}Page`)?.classList.add('active');
    document.querySelector(`.nav-item[data-page="${page}"]`)?.classList.add('active');

    const pageTitles = {
        home: '🐾 宠物情感记录',
        pets: '🐾 我的宠物',
        collections: '📚 我的合集',
        expenses: '💰 开销记录'
    };
    document.getElementById('pageTitle').textContent = pageTitles[page] || '🐾 宠物情感记录';

    const fabBtn = document.getElementById('fabBtn');
    fabBtn.style.display = page === 'home' || page === 'pets' ? 'block' : 'none';

    const filterBtn = document.getElementById('filterBtn');
    filterBtn.style.display = page === 'home' ? 'block' : 'none';

    if (page === 'home') renderRecords();
    if (page === 'pets') renderPets();
    if (page === 'collections') renderCollections();
    if (page === 'expenses') renderExpenses();
}

function toggleFilter() {
    const filterBar = document.getElementById('filterBar');
    filterBar.style.display = filterBar.style.display === 'none' ? 'flex' : 'none';
}

function clearFilter() {
    state.filterPetId = '';
    state.filterDate = '';
    document.getElementById('filterPet').value = '';
    document.getElementById('filterDate').value = '';
    renderRecords();
}

function applyFilter() {
    state.filterPetId = document.getElementById('filterPet').value;
    state.filterDate = document.getElementById('filterDate').value;
    renderRecords();
}

function renderPetOptions() {
    const pets = getPets();
    const filterPet = document.getElementById('filterPet');
    filterPet.innerHTML = '<option value="">全部宠物</option>' +
        pets.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
}

function renderRecords() {
    const records = getRecords();
    const pets = getPets();
    const recordsList = document.getElementById('recordsList');
    const emptyState = document.getElementById('emptyRecords');

    let filtered = records.sort((a, b) => b.createdAt - a.createdAt);

    if (state.filterPetId) {
        filtered = filtered.filter(r => r.petIds.includes(state.filterPetId));
    }
    if (state.filterDate) {
        filtered = filtered.filter(r => {
            const recordDate = new Date(r.createdAt).toISOString().split('T')[0];
            return recordDate === state.filterDate;
        });
    }

    if (filtered.length === 0) {
        recordsList.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    recordsList.innerHTML = filtered.map(record => {
        const recordPets = record.petIds.map(id => pets.find(p => p.id === id)).filter(Boolean);
        const imagesHtml = record.images && record.images.length > 0
            ? `<div class="record-images ${record.images.length === 1 ? 'single' : ''}">
                ${record.images.map(img => `<img src="${img}" alt="记录图片">`).join('')}
               </div>` : '';

        const moodsHtml = [];
        if (record.userMood) {
            const mood = USER_MOODS.find(m => m.value === record.userMood);
            if (mood) moodsHtml.push(`<span class="mood-badge">${mood.label.split(' ')[0]} ${recordPets[0]?.name || ''}</span>`);
        }
        if (record.petMood) {
            const pmood = PET_MOODS.find(m => m.value === record.petMood);
            if (pmood) moodsHtml.push(`<span class="mood-badge">${pmood.label}</span>`);
        }

        const tagsHtml = record.tags && record.tags.length > 0
            ? `<div class="record-tags">${record.tags.map(t => `<span class="tag">#${t}</span>`).join('')}</div>` : '';

        const stickersHtml = record.stickers && record.stickers.length > 0
            ? record.stickers.map(s => `<span>${s}</span>`).join('') : '';

        return `
            <div class="record-card" onclick="viewRecord('${record.id}')">
                ${imagesHtml}
                <div class="record-header">
                    <div class="record-pets">
                        ${recordPets.map(p => `
                            <span class="pet-badge">
                                ${p.avatar ? `<img class="pet-avatar" src="${p.avatar}" alt="${p.name}">` : '🐾'}
                                ${p.name}
                            </span>
                        `).join('')}
                    </div>
                    ${stickersHtml}
                </div>
                ${moodsHtml.length > 0 ? `<div class="record-moods">${moodsHtml.join('')}</div>` : ''}
                ${record.text ? `<div class="record-text">${record.text}</div>` : ''}
                ${tagsHtml}
                <div class="record-footer">
                    <span>${formatDateTime(record.createdAt)}</span>
                    <div class="record-actions">
                        <button class="record-action-btn" onclick="event.stopPropagation(); editRecord('${record.id}')">✏️</button>
                        <button class="record-action-btn" onclick="event.stopPropagation(); deleteRecord('${record.id}')">🗑️</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function renderPets() {
    const pets = getPets();
    const petsList = document.getElementById('petsList');
    const emptyState = document.getElementById('emptyPets');

    if (pets.length === 0) {
        petsList.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    petsList.innerHTML = pets.map(pet => `
        <div class="pet-card" onclick="viewPetDetail('${pet.id}')">
            ${pet.avatar
            ? `<img class="pet-avatar-large" src="${pet.avatar}" alt="${pet.name}">`
            : `<img class="pet-avatar-large" src="https://picsum.photos/seed/${pet.id}/200/200" alt="${pet.name}">`}
            <h3>${pet.name}</h3>
            <p>${pet.breed || '宠物'}</p>
        </div>
    `).join('');
}

function renderPetDetail() {
    const pets = getPets();
    const pet = pets.find(p => p.id === state.currentPetId);
    if (!pet) return;

    const records = getRecords().filter(r => r.petIds.includes(pet.id));

    document.getElementById('petProfile').innerHTML = `
        ${pet.avatar
        ? `<img class="pet-avatar-large" src="${pet.avatar}" alt="${pet.name}">`
        : `<img class="pet-avatar-large" src="https://picsum.photos/seed/${pet.id}/200/200" alt="${pet.name}">`}
        <h2>${pet.name}</h2>
        <div class="pet-info">
            <span>${pet.gender === 'male' ? '♂ 男孩' : pet.gender === 'female' ? '♀ 女孩' : ''}</span>
            <span>${pet.breed || ''}</span>
            <span>${calculateAge(pet.birthday)}</span>
        </div>
        <p style="margin-top: 8px; font-size: 14px; color: var(--text-secondary);">
            到家 ${pet.arrivalDate ? formatDate(pet.arrivalDate) : '未知'}
        </p>
    `;

    const recordsList = document.getElementById('petRecordsList');
    if (records.length === 0) {
        recordsList.innerHTML = '<div class="empty-state"><p>还没有记录</p></div>';
    } else {
        recordsList.innerHTML = records.sort((a, b) => b.createdAt - a.createdAt).map(record => {
            const imagesHtml = record.images && record.images.length > 0
                ? `<div class="record-images ${record.images.length === 1 ? 'single' : ''}">
                    ${record.images.map(img => `<img src="${img}" alt="记录图片">`).join('')}
                   </div>` : '';
            const moodsHtml = [];
            if (record.userMood) {
                const mood = USER_MOODS.find(m => m.value === record.userMood);
                if (mood) moodsHtml.push(`<span class="mood-badge">${mood.label}</span>`);
            }
            if (record.petMood) {
                const pmood = PET_MOODS.find(m => m.value === record.petMood);
                if (pmood) moodsHtml.push(`<span class="mood-badge">${pmood.label}</span>`);
            }
            return `
                <div class="record-card" onclick="viewRecord('${record.id}')">
                    ${imagesHtml}
                    ${moodsHtml.length > 0 ? `<div class="record-moods">${moodsHtml.join('')}</div>` : ''}
                    ${record.text ? `<div class="record-text">${record.text}</div>` : ''}
                    <div class="record-footer">
                        <span>${formatDateTime(record.createdAt)}</span>
                    </div>
                </div>
            `;
        }).join('');
    }
}

function viewPetDetail(petId) {
    state.currentPetId = petId;
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('petDetailPage').classList.add('active');
    document.getElementById('pageTitle').textContent = '🐾 宠物详情';
    document.getElementById('fabBtn').style.display = 'none';
    document.getElementById('filterBtn').style.display = 'none';
    renderPetDetail();
}

function renderCollections() {
    const collections = getCollections();
    const records = getRecords();
    const list = document.getElementById('collectionsList');
    const emptyState = document.getElementById('emptyCollections');

    if (collections.length === 0) {
        list.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    list.innerHTML = collections.map(col => {
        const recordCount = col.recordIds.length;
        return `
            <div class="collection-card" onclick="viewCollectionDetail('${col.id}')">
                <h3>${col.name}</h3>
                <p>${recordCount} 条记录</p>
            </div>
        `;
    }).join('');
}

function viewCollectionDetail(collectionId) {
    state.currentCollectionId = collectionId;
    const collections = getCollections();
    const collection = collections.find(c => c.id === collectionId);
    const records = getRecords().filter(r => collection.recordIds.includes(r.id));
    const pets = getPets();

    document.getElementById('collectionHeader').innerHTML = `
        <h2>${collection.name}</h2>
        <button class="btn-text" onclick="deleteCollection('${collectionId}')">删除</button>
    `;

    const list = document.getElementById('collectionRecordsList');
    if (records.length === 0) {
        list.innerHTML = '<div class="empty-state"><p>还没有记录</p></div>';
    } else {
        list.innerHTML = records.sort((a, b) => b.createdAt - a.createdAt).map(record => {
            const recordPets = record.petIds.map(id => pets.find(p => p.id === id)).filter(Boolean);
            const imagesHtml = record.images && record.images.length > 0
                ? `<div class="record-images ${record.images.length === 1 ? 'single' : ''}">
                    ${record.images.map(img => `<img src="${img}" alt="记录图片">`).join('')}
                   </div>` : '';
            return `
                <div class="record-card" onclick="viewRecord('${record.id}')">
                    ${imagesHtml}
                    <div class="record-header">
                        <div class="record-pets">
                            ${recordPets.map(p => `<span class="pet-badge">🐾 ${p.name}</span>`).join('')}
                        </div>
                    </div>
                    ${record.text ? `<div class="record-text">${record.text}</div>` : ''}
                    <div class="record-footer">
                        <span>${formatDateTime(record.createdAt)}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('collectionDetailPage').classList.add('active');
    document.getElementById('fabBtn').style.display = 'none';
    document.getElementById('filterBtn').style.display = 'none';
}

function renderExpenses() {
    const expenses = getExpenses();
    const list = document.getElementById('expensesList');
    const emptyState = document.getElementById('emptyExpenses');

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const monthTotal = expenses
        .filter(e => new Date(e.date).getTime() >= monthStart)
        .reduce((sum, e) => sum + e.amount, 0);
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);

    document.getElementById('monthExpense').textContent = `¥${monthTotal}`;
    document.getElementById('totalExpense').textContent = `¥${total}`;

    if (expenses.length === 0) {
        list.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    list.innerHTML = expenses.sort((a, b) => new Date(b.date) - new Date(a.date)).map(exp => {
        const cat = EXPENSE_CATEGORIES.find(c => c.value === exp.category);
        return `
            <div class="expense-item">
                <div class="expense-info">
                    <div class="expense-icon ${exp.category}">${cat?.icon || '📦'}</div>
                    <div class="expense-details">
                        <h4>${exp.description || cat?.label || '其他'}</h4>
                        <p>${exp.date} ${cat?.label || ''}</p>
                    </div>
                </div>
                <div class="expense-amount">¥${exp.amount}</div>
            </div>
        `;
    }).join('');
}

function showAddPetModal() {
    state.editingPet = null;
    document.getElementById('modalContent').innerHTML = `
        <div class="modal-header">
            <h2>添加宠物</h2>
            <button class="modal-close" onclick="closeModal()">×</button>
        </div>
        <div class="modal-body">
            <div class="form-group">
                <label>头像</label>
                <div class="avatar-upload" onclick="document.getElementById('petAvatarInput').click()">
                    <span>+</span>
                </div>
                <input type="file" id="petAvatarInput" accept="image/*" style="display:none" onchange="handlePetAvatarUpload(event)">
            </div>
            <div class="form-group">
                <label>名称 *</label>
                <input type="text" id="petNameInput" placeholder="给宠物取个名字">
            </div>
            <div class="form-group">
                <label>性别</label>
                <select id="petGenderInput">
                    <option value="">未知</option>
                    <option value="male">♂ 男孩</option>
                    <option value="female">♀ 女孩</option>
                </select>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>品种</label>
                    <input type="text" id="petBreedInput" placeholder="如：柯基">
                </div>
                <div class="form-group">
                    <label>生日</label>
                    <input type="date" id="petBirthdayInput">
                </div>
            </div>
            <div class="form-group">
                <label>到家日期</label>
                <input type="date" id="petArrivalInput">
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn-secondary" onclick="closeModal()">取消</button>
            <button class="btn-primary" onclick="savePet()">保存</button>
        </div>
    `;
    document.getElementById('modalOverlay').style.display = 'flex';
}

function handlePetAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 500 * 1024) {
        showToast('图片大小不能超过500KB');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const avatarUpload = document.querySelector('.avatar-upload');
        avatarUpload.innerHTML = `<img src="${e.target.result}" alt="头像">`;
        avatarUpload.dataset.avatar = e.target.result;
    };
    reader.readAsDataURL(file);
}

function savePet() {
    const name = document.getElementById('petNameInput').value.trim();
    if (!name) {
        showToast('请输入宠物名称');
        return;
    }

    const pets = getPets();
    const avatarUpload = document.querySelector('.avatar-upload');

    const pet = {
        id: generateId(),
        name,
        gender: document.getElementById('petGenderInput').value,
        breed: document.getElementById('petBreedInput').value,
        birthday: document.getElementById('petBirthdayInput').value,
        arrivalDate: document.getElementById('petArrivalInput').value,
        avatar: avatarUpload.dataset?.avatar || ''
    };

    if (state.editingPet) {
        const index = pets.findIndex(p => p.id === state.editingPet);
        if (index !== -1) {
            pet.id = state.editingPet;
            pets[index] = pet;
        }
    } else {
        pets.push(pet);
    }

    setData(STORAGE_KEYS.PETS, pets);
    closeModal();
    showToast(state.editingPet ? '宠物信息已更新' : '宠物添加成功');
    renderPets();
    renderPetOptions();
}

function showAddRecordModal(record = null) {
    const pets = getPets();
    state.editingRecord = record;

    document.getElementById('modalContent').innerHTML = `
        <div class="modal-header">
            <h2>${record ? '编辑记录' : '创建记录'}</h2>
            <button class="modal-close" onclick="closeModal()">×</button>
        </div>
        <div class="modal-body">
            <div class="form-group">
                <label>照片（可选，最多9张）</label>
                <div class="image-upload" id="imageUploadArea">
                    <div class="add-image-btn" onclick="document.getElementById('recordImagesInput').click()">+</div>
                </div>
                <input type="file" id="recordImagesInput" accept="image/*" multiple style="display:none" onchange="handleRecordImagesUpload(event)">
            </div>
            <div class="form-group">
                <label>宠物 *</label>
                <div class="pet-selector" id="petSelector">
                    ${pets.map(p => `
                        <label class="pet-selector-item ${record?.petIds?.includes(p.id) ? 'selected' : ''}">
                            <input type="checkbox" value="${p.id}" ${record?.petIds?.includes(p.id) ? 'checked' : ''}>
                            ${p.avatar ? `<img src="${p.avatar}" style="width:24px;height:24px;border-radius:50%;">` : '🐾'}
                            ${p.name}
                        </label>
                    `).join('')}
                </div>
            </div>
            <div class="form-group">
                <label>文字（可选）</label>
                <textarea id="recordTextInput" placeholder="记录这一刻...">${record?.text || ''}</textarea>
            </div>
            <div class="form-group">
                <label>我的心情</label>
                <div class="mood-selector" id="userMoodSelector">
                    ${USER_MOODS.map(m => `
                        <div class="mood-option ${record?.userMood === m.value ? 'selected' : ''}" data-value="${m.value}">
                            ${m.label}
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="form-group">
                <label>宠物心情</label>
                <div class="mood-selector" id="petMoodSelector">
                    ${PET_MOODS.map(m => `
                        <div class="mood-option ${record?.petMood === m.value ? 'selected' : ''}" data-value="${m.value}">
                            ${m.label}
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="form-group">
                <label>贴纸</label>
                <div class="sticker-bar" id="stickerBar">
                    ${STICKERS.map(s => `
                        <button class="sticker-btn ${record?.stickers?.includes(s) ? 'selected' : ''}" data-sticker="${s}">${s}</button>
                    `).join('')}
                </div>
            </div>
            <div class="form-group">
                <label>标签（用逗号分隔）</label>
                <input type="text" id="recordTagsInput" placeholder="如：吃饭,开心" value="${record?.tags?.join(',') || ''}">
            </div>
            <div class="form-group">
                <label>健康状态</label>
                <div class="health-slider">
                    <input type="range" id="recordHealthInput" min="0" max="100" value="${record?.healthStatus || 100}">
                    <span id="healthValue">${record?.healthStatus || 100}%</span>
                </div>
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn-secondary" onclick="closeModal()">取消</button>
            <button class="btn-primary" onclick="saveRecord()">发布</button>
        </div>
    `;

    if (record?.images?.length > 0) {
        record.images.forEach(img => addImageToUpload(img));
    }

    setupModalInteractions();
    document.getElementById('modalOverlay').style.display = 'flex';
}

function setupModalInteractions() {
    document.querySelectorAll('.pet-selector-item').forEach(item => {
        item.addEventListener('click', () => {
            item.classList.toggle('selected');
            const checkbox = item.querySelector('input[type="checkbox"]');
            checkbox.checked = !checkbox.checked;
        });
    });

    document.querySelectorAll('#userMoodSelector .mood-option').forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelectorAll('#userMoodSelector .mood-option').forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
        });
    });

    document.querySelectorAll('#petMoodSelector .mood-option').forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelectorAll('#petMoodSelector .mood-option').forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
        });
    });

    document.querySelectorAll('.sticker-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.classList.toggle('selected');
        });
    });

    document.getElementById('recordHealthInput')?.addEventListener('input', (e) => {
        document.getElementById('healthValue').textContent = e.target.value + '%';
    });
}

let uploadedImages = [];

function handleRecordImagesUpload(event) {
    const files = Array.from(event.target.files);
    files.forEach(file => {
        if (uploadedImages.length >= 9) {
            showToast('最多上传9张图片');
            return;
        }
        if (file.size > 500 * 1024) {
            showToast('单张图片大小不能超过500KB');
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            addImageToUpload(e.target.result);
        };
        reader.readAsDataURL(file);
    });
    event.target.value = '';
}

function addImageToUpload(src) {
    uploadedImages.push(src);
    const area = document.getElementById('imageUploadArea');
    const addBtn = area.querySelector('.add-image-btn');
    const imgItem = document.createElement('div');
    imgItem.className = 'image-upload-item';
    imgItem.innerHTML = `
        <img src="${src}" alt="上传图片">
        <button class="remove-btn" onclick="removeImage(this, '${src}')">×</button>
    `;
    area.insertBefore(imgItem, addBtn);

    if (uploadedImages.length >= 9) {
        addBtn.style.display = 'none';
    }
}

function removeImage(btn, src) {
    uploadedImages = uploadedImages.filter(img => img !== src);
    btn.parentElement.remove();
    if (uploadedImages.length < 9) {
        document.querySelector('.add-image-btn').style.display = '';
    }
}

function saveRecord() {
    const selectedPets = Array.from(document.querySelectorAll('#petSelector input:checked')).map(i => i.value);
    if (selectedPets.length === 0) {
        showToast('请选择至少一个宠物');
        return;
    }

    const userMood = document.querySelector('#userMoodSelector .mood-option.selected')?.dataset.value;
    const petMood = document.querySelector('#petMoodSelector .mood-option.selected')?.dataset.value;
    const stickers = Array.from(document.querySelectorAll('.sticker-btn.selected')).map(b => b.dataset.sticker);
    const tagsInput = document.getElementById('recordTagsInput').value;
    const tags = tagsInput.split(',').map(t => t.trim()).filter(t => t);

    const records = getRecords();
    const record = {
        id: state.editingRecord?.id || generateId(),
        images: uploadedImages,
        text: document.getElementById('recordTextInput').value,
        petIds: selectedPets,
        userMood: userMood || '',
        petMood: petMood || '',
        stickers: stickers,
        tags: tags,
        healthStatus: parseInt(document.getElementById('recordHealthInput').value) || 100,
        createdAt: state.editingRecord?.createdAt || Date.now(),
        updatedAt: Date.now()
    };

    if (state.editingRecord) {
        const index = records.findIndex(r => r.id === state.editingRecord.id);
        if (index !== -1) records[index] = record;
    } else {
        records.push(record);
    }

    setData(STORAGE_KEYS.RECORDS, records);
    closeModal();
    uploadedImages = [];
    showToast(state.editingRecord ? '记录已更新' : '记录发布成功');
    renderRecords();
}

function showAddCollectionModal() {
    document.getElementById('modalContent').innerHTML = `
        <div class="modal-header">
            <h2>创建合集</h2>
            <button class="modal-close" onclick="closeModal()">×</button>
        </div>
        <div class="modal-body">
            <div class="form-group">
                <label>名称</label>
                <input type="text" id="collectionNameInput" placeholder="如：生病恢复记录">
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn-secondary" onclick="closeModal()">取消</button>
            <button class="btn-primary" onclick="saveCollection()">创建</button>
        </div>
    `;
    document.getElementById('modalOverlay').style.display = 'flex';
}

function saveCollection() {
    const name = document.getElementById('collectionNameInput').value.trim();
    if (!name) {
        showToast('请输入合集名称');
        return;
    }

    const collections = getCollections();
    collections.push({
        id: generateId(),
        name,
        recordIds: [],
        createdAt: Date.now()
    });

    setData(STORAGE_KEYS.COLLECTIONS, collections);
    closeModal();
    showToast('合集创建成功');
    renderCollections();
}

function deleteCollection(collectionId) {
    if (!confirm('确定要删除这个合集吗？')) return;

    const collections = getCollections().filter(c => c.id !== collectionId);
    setData(STORAGE_KEYS.COLLECTIONS, collections);
    showToast('合集已删除');
    switchPage('collections');
}

function showAddExpenseModal() {
    document.getElementById('modalContent').innerHTML = `
        <div class="modal-header">
            <h2>记一笔开销</h2>
            <button class="modal-close" onclick="closeModal()">×</button>
        </div>
        <div class="modal-body">
            <div class="form-group">
                <label>金额 *</label>
                <input type="number" id="expenseAmountInput" placeholder="0.00" step="0.01">
            </div>
            <div class="form-group">
                <label>类别</label>
                <select id="expenseCategoryInput">
                    ${EXPENSE_CATEGORIES.map(c => `<option value="${c.value}">${c.icon} ${c.label}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>描述</label>
                <input type="text" id="expenseDescInput" placeholder="如：狗粮、疫苗">
            </div>
            <div class="form-group">
                <label>日期</label>
                <input type="date" id="expenseDateInput" value="${new Date().toISOString().split('T')[0]}">
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn-secondary" onclick="closeModal()">取消</button>
            <button class="btn-primary" onclick="saveExpense()">保存</button>
        </div>
    `;
    document.getElementById('modalOverlay').style.display = 'flex';
}

function saveExpense() {
    const amount = parseFloat(document.getElementById('expenseAmountInput').value);
    if (!amount || amount <= 0) {
        showToast('请输入有效金额');
        return;
    }

    const expenses = getExpenses();
    expenses.push({
        id: generateId(),
        amount,
        category: document.getElementById('expenseCategoryInput').value,
        description: document.getElementById('expenseDescInput').value,
        date: document.getElementById('expenseDateInput').value
    });

    setData(STORAGE_KEYS.EXPENSES, expenses);
    closeModal();
    showToast('开销已记录');
    renderExpenses();
}

function viewRecord(recordId) {
    const records = getRecords();
    const record = records.find(r => r.id === recordId);
    if (!record) return;

    const pets = getPets();
    const recordPets = record.petIds.map(id => pets.find(p => p.id === id)).filter(Boolean);
    const collections = getCollections().filter(c => !c.recordIds.includes(recordId));

    const imagesHtml = record.images && record.images.length > 0
        ? `<div class="record-images" style="flex-wrap: wrap;">
            ${record.images.map(img => `<img src="${img}" alt="记录图片" style="width: 100%; height: auto; margin-bottom: 8px;">`).join('')}
           </div>` : '';

    let html = `
        <div class="modal-header">
            <h2>记录详情</h2>
            <button class="modal-close" onclick="closeModal()">×</button>
        </div>
        <div class="modal-body">
            ${imagesHtml}
            <div class="form-group">
                <label>宠物</label>
                <div class="record-pets">
                    ${recordPets.map(p => `<span class="pet-badge">🐾 ${p.name}</span>`).join('')}
                </div>
            </div>
            ${record.text ? `<div class="form-group"><label>文字</label><p>${record.text}</p></div>` : ''}
            ${record.userMood || record.petMood ? `
                <div class="form-group">
                    <label>心情</label>
                    <div class="record-moods">
                        ${record.userMood ? `<span class="mood-badge">${USER_MOODS.find(m => m.value === record.userMood)?.label || ''}</span>` : ''}
                        ${record.petMood ? `<span class="mood-badge">${PET_MOODS.find(m => m.value === record.petMood)?.label || ''}</span>` : ''}
                    </div>
                </div>
            ` : ''}
            ${record.stickers?.length ? `<div class="form-group"><label>贴纸</label><div>${record.stickers.map(s => `<span style="font-size:24px">${s}</span>`).join('')}</div></div>` : ''}
            ${record.tags?.length ? `<div class="form-group"><label>标签</label><div class="record-tags">${record.tags.map(t => `<span class="tag">#${t}</span>`).join('')}</div></div>` : ''}
            <div class="form-group">
                <label>时间</label>
                <p>${formatDateTime(record.createdAt)}</p>
            </div>
    `;

    if (collections.length > 0) {
        html += `
            <div class="form-group">
                <label>添加到合集</label>
                <div class="collection-selector">
                    ${collections.map(c => `
                        <div class="collection-option" onclick="addToCollection('${c.id}', '${recordId}')">
                            📚 ${c.name}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    html += '</div>';
    document.getElementById('modalContent').innerHTML = html;
    document.getElementById('modalOverlay').style.display = 'flex';
}

function addToCollection(collectionId, recordId) {
    const collections = getCollections();
    const collection = collections.find(c => c.id === collectionId);
    if (collection && !collection.recordIds.includes(recordId)) {
        collection.recordIds.push(recordId);
        setData(STORAGE_KEYS.COLLECTIONS, collections);
        showToast('已添加到合集');
        closeModal();
    }
}

function editRecord(recordId) {
    const record = getRecords().find(r => r.id === recordId);
    if (record) {
        uploadedImages = record.images ? [...record.images] : [];
        showAddRecordModal(record);
    }
}

function deleteRecord(recordId) {
    if (!confirm('确定要删除这条记录吗？')) return;

    let records = getRecords().filter(r => r.id !== recordId);
    setData(STORAGE_KEYS.RECORDS, records);

    const collections = getCollections();
    collections.forEach(c => {
        c.recordIds = c.recordIds.filter(id => id !== recordId);
    });
    setData(STORAGE_KEYS.COLLECTIONS, collections);

    showToast('记录已删除');
    renderRecords();
}

function showCreateModal() {
    const pets = getPets();
    if (pets.length === 0) {
        showToast('请先添加宠物');
        switchPage('pets');
        setTimeout(showAddPetModal, 300);
        return;
    }
    uploadedImages = [];
    showAddRecordModal();
}

function closeModal(event) {
    if (event && event.target !== document.getElementById('modalOverlay')) return;
    document.getElementById('modalOverlay').style.display = 'none';
    uploadedImages = [];
}

function init() {
    renderPetOptions();
    renderRecords();
    renderPets();
    switchPage('home');
}

document.addEventListener('DOMContentLoaded', init);
