// 數據存儲
let meetingData = [
    {
        id: 1,
        roomName: "會議室 A",
        participantName: "張三",
        position: "專案經理",
        timeSlot: "15:30-16:30",
        participantInfo: "男性，35歲，負責業務規劃",
        refreshments: "咖啡、餅乾",
        status: "incomplete"
    },
    {
        id: 2,
        roomName: "會議室 B",
        participantName: "李四",
        position: "技術總監",
        timeSlot: "16:00-17:00",
        participantInfo: "女性，42歲，技術背景",
        refreshments: "Asahi SUPER DRY、水果",
        status: "completed"
    },
    {
        id: 3,
        roomName: "會議室 C",
        participantName: "王五",
        position: "銷售代表",
        timeSlot: "15:45-16:45",
        participantInfo: "男性，28歲，業務專員",
        refreshments: "茶水、點心",
        status: "incomplete"
    }
];

let currentId = 4;
let editingId = null;

// DOM 元素
const tableBody = document.getElementById('tableBody');
const modal = document.getElementById('modal');
const addBtn = document.getElementById('addBtn');
const closeBtn = document.querySelector('.close');
const cancelBtn = document.getElementById('cancelBtn');
const meetingForm = document.getElementById('meetingForm');
const modalTitle = document.getElementById('modalTitle');
const statusFilter = document.getElementById('statusFilter');

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    renderTable();
    bindEvents();
});

// 綁定事件
function bindEvents() {
    addBtn.addEventListener('click', openAddModal);
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    meetingForm.addEventListener('submit', handleFormSubmit);
    statusFilter.addEventListener('change', renderTable);
    
    // 點擊模態框外部關閉
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });
}

// 渲染表格
function renderTable() {
    const filterValue = statusFilter.value;
    let filteredData = meetingData;
    
    if (filterValue !== 'all') {
        filteredData = meetingData.filter(item => item.status === filterValue);
    }
    
    tableBody.innerHTML = '';
    
    if (filteredData.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 40px; color: #666;">
                    暫無數據
                </td>
            </tr>
        `;
        return;
    }
    
    filteredData.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.roomName}</td>
            <td>${item.participantName}</td>
            <td>${item.position}</td>
            <td>${item.timeSlot}</td>
            <td>${item.participantInfo || '-'}</td>
            <td>${item.refreshments || '-'}</td>
            <td>
                <span class="status ${item.status}">
                    ${item.status === 'completed' ? '已完成' : '未完成'}
                </span>
            </td>
            <td>
                <div class="actions">
                    <button class="btn btn-warning" onclick="editItem(${item.id})">
                        編輯
                    </button>
                    <button class="btn ${item.status === 'completed' ? 'btn-secondary' : 'btn-success'}" 
                            onclick="toggleStatus(${item.id})">
                        ${item.status === 'completed' ? '標記未完成' : '標記完成'}
                    </button>
                    <button class="btn btn-danger" onclick="deleteItem(${item.id})">
                        刪除
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// 打開新增模態框
function openAddModal() {
    editingId = null;
    modalTitle.textContent = '新增會議室分配';
    meetingForm.reset();
    document.getElementById('status').value = 'incomplete';
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// 打開編輯模態框
function editItem(id) {
    const item = meetingData.find(data => data.id === id);
    if (!item) return;
    
    editingId = id;
    modalTitle.textContent = '編輯會議室分配';
    
    // 填充表單數據
    document.getElementById('roomName').value = item.roomName;
    document.getElementById('participantName').value = item.participantName;
    document.getElementById('position').value = item.position;
    document.getElementById('timeSlot').value = item.timeSlot;
    document.getElementById('participantInfo').value = item.participantInfo || '';
    document.getElementById('refreshments').value = item.refreshments || '';
    document.getElementById('status').value = item.status;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// 關閉模態框
function closeModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    editingId = null;
    meetingForm.reset();
}

// 處理表單提交
function handleFormSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(meetingForm);
    const newItem = {
        roomName: formData.get('roomName').trim(),
        participantName: formData.get('participantName').trim(),
        position: formData.get('position').trim(),
        timeSlot: formData.get('timeSlot').trim(),
        participantInfo: formData.get('participantInfo').trim(),
        refreshments: formData.get('refreshments').trim(),
        status: formData.get('status')
    };
    
    // 驗證必填欄位
    if (!newItem.roomName || !newItem.participantName || !newItem.position || !newItem.timeSlot) {
        alert('請填寫所有必填欄位！');
        return;
    }
    
    if (editingId) {
        // 編輯現有項目
        const index = meetingData.findIndex(item => item.id === editingId);
        if (index !== -1) {
            meetingData[index] = { ...newItem, id: editingId };
            showNotification('會議室分配已更新！', 'success');
        }
    } else {
        // 新增項目
        newItem.id = currentId++;
        meetingData.push(newItem);
        showNotification('會議室分配已新增！', 'success');
    }
    
    renderTable();
    closeModal();
}

// 切換狀態
function toggleStatus(id) {
    const item = meetingData.find(data => data.id === id);
    if (item) {
        item.status = item.status === 'completed' ? 'incomplete' : 'completed';
        const statusText = item.status === 'completed' ? '已完成' : '未完成';
        showNotification(`狀態已更新為：${statusText}`, 'info');
        renderTable();
    }
}

// 刪除項目
function deleteItem(id) {
    if (confirm('確定要刪除這筆會議室分配記錄嗎？')) {
        const index = meetingData.findIndex(item => item.id === id);
        if (index !== -1) {
            meetingData.splice(index, 1);
            showNotification('會議室分配已刪除！', 'error');
            renderTable();
        }
    }
}

// 顯示通知
function showNotification(message, type = 'info') {
    // 創建通知元素
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // 添加通知樣式（如果還沒有）
    if (!document.querySelector('#notificationStyles')) {
        const style = document.createElement('style');
        style.id = 'notificationStyles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 5px;
                color: white;
                font-weight: 500;
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: space-between;
                min-width: 300px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
                animation: slideIn 0.3s ease;
            }
            
            .notification-success {
                background: #28a745;
            }
            
            .notification-error {
                background: #dc3545;
            }
            
            .notification-info {
                background: #17a2b8;
            }
            
            .notification button {
                background: none;
                border: none;
                color: white;
                font-size: 18px;
                cursor: pointer;
                margin-left: 15px;
                padding: 0;
                width: 20px;
                height: 20px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // 添加到頁面
    document.body.appendChild(notification);
    
    // 3秒後自動移除
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}

// 鍵盤快捷鍵
document.addEventListener('keydown', function(event) {
    // ESC 鍵關閉模態框
    if (event.key === 'Escape' && modal.style.display === 'block') {
        closeModal();
    }
    
    // Ctrl+N 新增
    if (event.ctrlKey && event.key === 'n') {
        event.preventDefault();
        openAddModal();
    }
});

// 導出數據功能
function exportData() {
    const dataStr = JSON.stringify(meetingData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `會議室分配_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
}

// 匯入數據功能
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const importedData = JSON.parse(e.target.result);
                    if (Array.isArray(importedData)) {
                        meetingData = importedData;
                        currentId = Math.max(...meetingData.map(item => item.id), 0) + 1;
                        renderTable();
                        showNotification('數據匯入成功！', 'success');
                    } else {
                        throw new Error('無效的數據格式');
                    }
                } catch (error) {
                    alert('匯入失敗：無效的 JSON 文件');
                }
            };
            reader.readAsText(file);
        }
    };
    
    input.click();
}

// 添加導出/匯入按鈕（可選）
window.addEventListener('load', function() {
    const controls = document.querySelector('.controls');
    const exportBtn = document.createElement('button');
    exportBtn.className = 'btn btn-secondary';
    exportBtn.textContent = '導出數據';
    exportBtn.onclick = exportData;
    
    const importBtn = document.createElement('button');
    importBtn.className = 'btn btn-secondary';
    importBtn.textContent = '匯入數據';
    importBtn.onclick = importData;
    
    controls.appendChild(exportBtn);
    controls.appendChild(importBtn);
});