// script.js - 添加貓咪表情功能

// 全域變數
let selectedHands = [];
let totalPoints = 0;
let totalItems = 0;

// DOM 元素
const emptyState = document.getElementById('empty-state');
const selectedHandsContainer = document.getElementById('selected-hands');
const calculatorFooter = document.getElementById('calculator-footer');
const totalPointsElement = document.getElementById('total-points');
const totalItemsElement = document.getElementById('total-items');
const clearAllButton = document.getElementById('clear-all');
const catFace = document.getElementById('cat-face');
const catTooltip = document.getElementById('cat-tooltip');

// 貓咪表情配置
const catExpressions = {
    happy: {
        emoji: '😸',
        message: '我很開心！',
        animation: 'happy',
        range: [0, 20]
    },
    nervous: {
        emoji: '😿',
        message: '有點緊張...',
        animation: 'nervous',
        range: [21, 49]
    },
    worried: {
        emoji: '🙀',
        message: '我開始擔心了',
        animation: 'worried',
        range: [50, 99]
    },
    scared: {
        emoji: '😱',
        message: '好可怕啊！',
        animation: 'scared',
        range: [100, 199]
    },
    terrified: {
        emoji: '😰',
        message: '救命啊！！！',
        animation: 'terrified',
        range: [200, Infinity]
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeHandItems();
    updateCalculator();
    
    // 清除按鈕事件
    clearAllButton.addEventListener('click', clearAllHands);
});

// 初始化牌組項目事件
function initializeHandItems() {
    const handItems = document.querySelectorAll('.hand-item');
    
    handItems.forEach(item => {
        item.addEventListener('click', function(e) {
            // 防止點擊控制按鈕時觸發
            if (e.target.closest('.hand-controls')) {
                return;
            }
            
            const handData = JSON.parse(this.dataset.hand);
            addHand(handData);
        });
    });
}

// 新增牌組
function addHand(handData) {
    const existingIndex = selectedHands.findIndex(item => item.id === handData.id);
    
    if (existingIndex !== -1) {
        // 已存在的牌組
        if (handData.canRepeat) {
            // 可重複：增加數量
            selectedHands[existingIndex].count += 1;
            updateHandDisplay(handData.id);
            updateCalculator();
        }
        // 不可重複的牌組不做任何操作
    } else {
        // 新增牌組
        selectedHands.push({
            ...handData,
            count: 1
        });
        createHandDisplay(handData);
        updateCalculator();
    }
    
    // 更新菜單項目狀態
    updateMenuItemStatus(handData.id);
}

// 創建牌組顯示
function createHandDisplay(handData) {
    const handElement = document.createElement('div');
    handElement.className = 'selected-hand-item';
    handElement.dataset.handId = handData.id;
    
    handElement.innerHTML = `
        <div class="selected-hand-info">
            <div class="selected-hand-name">${handData.name}</div>
            <div class="selected-hand-points">${handData.points} 番 × <span class="count">${selectedHands.find(h => h.id === handData.id).count}</span></div>
        </div>
        <div class="hand-controls">
            <button class="control-btn minus-btn" onclick="adjustCount(${handData.id}, -1)">−</button>
            <span class="count-display">${selectedHands.find(h => h.id === handData.id).count}</span>
            ${handData.canRepeat ? `<button class="control-btn plus-btn" onclick="adjustCount(${handData.id}, 1)">+</button>` : ''}
            <button class="control-btn remove-btn" onclick="removeHand(${handData.id})">×</button>
        </div>
    `;
    
    selectedHandsContainer.appendChild(handElement);
}

// 更新牌組顯示
function updateHandDisplay(handId) {
    const handElement = document.querySelector(`[data-hand-id="${handId}"]`);
    const hand = selectedHands.find(h => h.id === handId);
    
    if (handElement && hand) {
        const countSpan = handElement.querySelector('.selected-hand-points .count');
        const countDisplay = handElement.querySelector('.count-display');
        
        if (countSpan) countSpan.textContent = hand.count;
        if (countDisplay) countDisplay.textContent = hand.count;
    }
}

// 調整數量
function adjustCount(handId, delta) {
    const handIndex = selectedHands.findIndex(h => h.id === handId);
    
    if (handIndex !== -1) {
        const newCount = selectedHands[handIndex].count + delta;
        
        if (newCount <= 0) {
            removeHand(handId);
        } else if (newCount <= 10) { // 限制最大數量
            selectedHands[handIndex].count = newCount;
            updateHandDisplay(handId);
            updateCalculator();
        }
    }
}

// 移除牌組
function removeHand(handId) {
    // 從陣列中移除
    selectedHands = selectedHands.filter(hand => hand.id !== handId);
    
    // 移除顯示元素
    const handElement = document.querySelector(`[data-hand-id="${handId}"]`);
    if (handElement) {
        handElement.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            handElement.remove();
            updateCalculator();
            updateMenuItemStatus(handId);
        }, 300);
    } else {
        updateCalculator();
        updateMenuItemStatus(handId);
    }
}

// 清除所有牌組
function clearAllHands() {
    if (selectedHands.length === 0) return;
    
    // 添加確認對話框
    if (confirm('確定要清除所有已選擇的牌組嗎？')) {
        const handIds = selectedHands.map(hand => hand.id);
        selectedHands = [];
        selectedHandsContainer.innerHTML = '';
        
        // 更新所有菜單項目狀態
        handIds.forEach(id => updateMenuItemStatus(id));
        
        updateCalculator();
    }
}

// 更新貓咪表情
function updateCatExpression() {
    // 根據番數找到對應的表情
    let currentExpression = catExpressions.happy; // 預設開心
    
    for (const [key, expression] of Object.entries(catExpressions)) {
        if (totalPoints >= expression.range[0] && totalPoints <= expression.range[1]) {
            currentExpression = expression;
            break;
        }
    }
    
    // 更新貓咪顯示
    catFace.textContent = currentExpression.emoji;
    catTooltip.textContent = currentExpression.message;
    
    // 移除所有動畫類別
    catFace.classList.remove('happy', 'nervous', 'worried', 'scared', 'terrified');
    
    // 添加新的動畫類別
    catFace.classList.add(currentExpression.animation);
    
    // 更新總分顏色
    updateTotalPointsColor();
}

// 更新總分顏色
function updateTotalPointsColor() {
    totalPointsElement.classList.remove('green', 'yellow', 'orange', 'red', 'dark-red');
    
    if (totalPoints <= 20) {
        totalPointsElement.classList.add('green');
    } else if (totalPoints <= 39) {
        totalPointsElement.classList.add('yellow');
    } else if (totalPoints <= 79) {
        totalPointsElement.classList.add('orange');
    } else if (totalPoints <= 130) {
        totalPointsElement.classList.add('red');
    } else {
        totalPointsElement.classList.add('dark-red');
    }
}

// 更新計算器
function updateCalculator() {
    // 計算總數
    totalPoints = selectedHands.reduce((sum, hand) => sum + (hand.points * hand.count), 0);
    totalItems = selectedHands.reduce((sum, hand) => sum + hand.count, 0);
    
    // 更新顯示
    totalPointsElement.textContent = totalPoints;
    totalItemsElement.textContent = `${totalItems} 個項目`;
    
    // 更新貓咪表情
    updateCatExpression();
    
    // 切換顯示狀態
    if (selectedHands.length === 0) {
        emptyState.style.display = 'block';
        selectedHandsContainer.style.display = 'none';
        calculatorFooter.style.display = 'none';
    } else {
        emptyState.style.display = 'none';
        selectedHandsContainer.style.display = 'block';
        calculatorFooter.style.display = 'block';
    }
}

// 更新菜單項目狀態
function updateMenuItemStatus(handId) {
    const menuItem = document.querySelector(`[data-hand='${JSON.stringify(getHandDataById(handId)).replace(/"/g, '&quot;')}']`);
    if (!menuItem) {
        // 如果直接查找失敗，嘗試通過 ID 查找
        const allMenuItems = document.querySelectorAll('.hand-item');
        for (let item of allMenuItems) {
            try {
                const itemData = JSON.parse(item.dataset.hand);
                if (itemData.id === handId) {
                    updateSingleMenuItemStatus(item, handId);
                    return;
                }
            } catch (e) {
                continue;
            }
        }
        return;
    }
    
    updateSingleMenuItemStatus(menuItem, handId);
}

// 更新單個菜單項目狀態
function updateSingleMenuItemStatus(menuItem, handId) {
    const selectedHand = selectedHands.find(h => h.id === handId);
    const handData = JSON.parse(menuItem.dataset.hand);
    
    // 移除所有狀態類
    menuItem.classList.remove('selected', 'disabled');
    
    // 移除現有的計數顯示
    const existingCount = menuItem.querySelector('.selected-count');
    if (existingCount) {
        existingCount.remove();
    }
    
    if (selectedHand) {
        menuItem.classList.add('selected');
        
        // 顯示數量
        if (selectedHand.count > 1) {
            const countElement = document.createElement('div');
            countElement.className = 'selected-count';
            countElement.textContent = selectedHand.count;
            menuItem.appendChild(countElement);
        }
        
        // 如果不可重複，設為禁用狀態
        if (!handData.canRepeat) {
            menuItem.classList.add('disabled');
        }
    }
}

// 根據 ID 獲取牌組資料
function getHandDataById(handId) {
    const allMenuItems = document.querySelectorAll('.hand-item');
    for (let item of allMenuItems) {
        try {
            const itemData = JSON.parse(item.dataset.hand);
            if (itemData.id === handId) {
                return itemData;
            }
        } catch (e) {
            continue;
        }
    }
    return null;
}

// 數據管理器（可選，用於後端整合）
class MahjongDataManager {
    constructor() {
        this.handsData = [];
        this.categories = {
            'green': { name: '基礎', minPoints: 1, maxPoints: 20 },
            'yellow': { name: '中級', minPoints: 21, maxPoints: 39 },
            'orange': { name: '高級', minPoints: 40, maxPoints: 79 },
            'red': { name: '極高', minPoints: 80, maxPoints: 130 },
            'dark-red': { name: '極限', minPoints: 131, maxPoints: 999 }
        };
    }

    // 新增牌組
    addHand({
        name,
        points,
        description,
        canRepeat = false,
        category = null
    }) {
        if (!name || !points || !description) {
            throw new Error('牌組名稱、番數和描述為必填欄位');
        }

        if (this.handsData.some(hand => hand.name === name)) {
            throw new Error(`牌組 "${name}" 已存在`);
        }

        const handCategory = category || this.getCategoryByPoints(points);
        const newHand = {
            id: this.generateId(),
            name,
            points,
            category: handCategory,
            description,
            canRepeat,
            createdAt: new Date().toISOString()
        };

        this.handsData.push(newHand);
        console.log(`✅ 成功新增牌組: ${name} (${points}番) - 貓咪說：${this.getCatComment(points)}`);
        return newHand;
    }

    // 貓咪評論功能
    getCatComment(points) {
        if (points <= 20) return '😸 這還可以接受喵~';
        if (points <= 49) return '😿 開始有點緊張了喵...';
        if (points <= 99) return '🙀 這讓我很擔心喵！';
        if (points <= 199) return '😱 太可怕了喵！！';
        return '😰 救命啊！這是什麼怪物喵！！！';
    }

    // 批量新增牌組
    addHands(handsArray) {
        const results = [];
        handsArray.forEach(hand => {
            try {
                results.push(this.addHand(hand));
            } catch (error) {
                console.error(`❌ 新增失敗: ${error.message}`);
            }
        });
        return results;
    }

    // 根據番數自動判斷分類
    getCategoryByPoints(points) {
        for (const [key, category] of Object.entries(this.categories)) {
            if (points >= category.minPoints && points <= category.maxPoints) {
                return key;
            }
        }
        return 'dark-red';
    }

    // 生成唯一ID
    generateId() {
        return Date.now() + Math.random().toString(36).substr(2, 9);
    }

    // 取得所有牌組
    getAllHands() {
        return this.handsData;
    }

    // 匯出資料
    exportData() {
        return {
            handsData: this.handsData,
            exportedAt: new Date().toISOString(),
            version: '1.0',
            catMessage: '😸 資料匯出完成喵！'
        };
    }
}

// 初始化數據管理器
const dataManager = new MahjongDataManager();

// 使用範例
console.log('🀄 台牌番數計算器已載入');
console.log('😸 貓咪助手已就位！');
console.log('💡 使用 dataManager.addHand() 可以新增牌組');

// CSS 動畫輔助
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(-20px);
        }
    }
`;
document.head.appendChild(style);

// 防止頁面刷新時丟失狀態（可選功能）
function saveState() {
    localStorage.setItem('mahjong-calculator-state', JSON.stringify({
        selectedHands,
        timestamp: Date.now()
    }));
}

function loadState() {
    try {
        const saved = localStorage.getItem('mahjong-calculator-state');
        if (saved) {
            const data = JSON.parse(saved);
            // 只載入1小時內的狀態
            if (Date.now() - data.timestamp < 3600000) {
                selectedHands = data.selectedHands || [];
                
                // 重建顯示
                selectedHands.forEach(hand => {
                    createHandDisplay(hand);
                    updateMenuItemStatus(hand.id);
                });
                
                updateCalculator();
                console.log('😸 載入之前的狀態成功喵！');
            }
        }
    } catch (e) {
        console.log('😿 無法載入先前狀態喵...');
    }
}

// 在頁面卸載時保存狀態
window.addEventListener('beforeunload', saveState);

// 載入先前狀態（可選）
// loadState();

// 貓咪互動彩蛋
catFace.addEventListener('click', function() {
    // 點擊貓咪的隱藏功能
    const messages = [
        '😸 喵！你點我做什麼？',
        '😺 我只是在幫你算番數而已~',
        '😹 番數越高我越緊張！',
        '😻 謝謝你使用我們的計算器！',
        '🙀 快住手！不要再加番數了！'
    ];
    
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    // 暫時顯示訊息
    const originalText = catTooltip.textContent;
    catTooltip.textContent = randomMessage;
    catTooltip.style.opacity = '1';
    
    setTimeout(() => {
        catTooltip.textContent = originalText;
        catTooltip.style.opacity = '0';
    }, 2000);
});