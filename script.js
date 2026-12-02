        // =================================================
        // 系統第一層頁面切換
        // =================================================

        function switchSystemPage(page) {
        
            document
                .querySelectorAll(".system-page")
                .forEach(function (section) {
        
                    section.classList.remove("active");
        
                });
        
        
            document
                .querySelectorAll(".system-nav-btn")
                .forEach(function (button) {
        
                    button.classList.remove("active");
        
                });
        
        
            const targetPage =
                document.getElementById(
                    "page-" + page
                );
        
        
            if (targetPage) {
        
                targetPage.classList.add(
                    "active"
                );
        
            }
        
        
            const targetButton =
                document.querySelector(
                    '.system-nav-btn[data-page="' +
                    page +
                    '"]'
                );
        
        
            if (targetButton) {
        
                targetButton.classList.add(
                    "active"
                );
        
            }
        
        
            // =================================================
            // 每次切換頁面都先恢復白色背景
            // 只有使用者在「報餐」頁面重新點晚餐
            // 才會透過 blackInput 的 change 事件變黑
            // =================================================
        
            document.body.classList.remove(
                "dark-mode"
            );
        
            document.body.classList.add(
                "white-mode"
            );
     }

        
        const GOOGLE_SCRIPT_URL =
            "https://script.google.com/macros/s/AKfycbz5A0b2thyY6D2ExzqC_IEizobQmFf6mxSHrw2rl7nWaBjsnjqOijuNf13rElb4aQPKUg/exec";
        
        // =================================================
        // 網址授權公司
        // 網頁一開就背景認證
        // =================================================
        
        async function initializeQueryCompanyAuth() {
        
            const queryCompany =
                document.getElementById("queryCompany");
        
            if (!queryCompany) return;
        
        
            // 取得網址帳號
            const pathname =
                window.location.pathname;
        
            const search =
                window.location.search;
        
            let account = "";
        
            if (
                pathname.startsWith("/wuci-lunch/")
            ) {
        
                account =
                    pathname
                        .substring("/wuci-lunch/".length)
                        .split("/")[0]
                        .trim();
        
            }
        
            if (
                !account &&
                search &&
                search !== "?"
            ) {
        
                const q =
                    search.substring(1).trim();
        
                account =
                    q.startsWith("account=")
                        ? decodeURIComponent(q.substring(8))
                        : (
                            !q.includes("=") &&
                            !q.includes("&")
                                ? decodeURIComponent(q)
                                : ""
                        );
        
            }
        
        
            if (!account) return;
        
        
            // 先讀取快取
            const cacheKey =
                "query_company_" + account;
        
            const cached =
                localStorage.getItem(cacheKey);
        
            if (cached) {
                queryCompany.value = cached;
            }
        
        
            // 背景向 GAS 認證
            try {
        
                const response =
                    await fetch(
                        GOOGLE_SCRIPT_URL +
                        "?action=checkQueryAuth" +
                        "&account=" +
                        encodeURIComponent(account)
                    );
        
                const result =
                    await response.json();
        
        
                if (
                    result.success &&
                    result.company
                ) {
        
                    queryCompany.value =
                        result.company;
        
                    localStorage.setItem(
                        cacheKey,
                        result.company
                    );
        
                }
        
            }
            catch (error) {
        
                console.error(
                    "授權查詢失敗：",
                    error
                );
        
            }
        
        }
      

        // =================================================
        // 目前分頁
        // =================================================

        let currentMode =
            "single";

        const inputField =
            document.getElementById(
                "empIdInput"
            );


        const nameInput =
            document.getElementById(
                "nameInput"
            );

        const proxyEmpIdInput =
            document.getElementById(
                "proxyEmpIdInput"
            );


        const companySelect =
            document.getElementById(
                "companySelect"
            );


        const unitSelect =
            document.getElementById(
                "unit"
            );


        const status =
            document.getElementById(
                "statusMsg"
            );


        const submitBtn =
            document.getElementById(
                "submitBtn"
            );

        const singleDateInput =
            document.getElementById(
                "single-date"
            );

        // =================================================
        // 代報人工號檢查
        // =================================================
        
        proxyEmpIdInput.addEventListener(
            "input",
            function () {
        
                this.value =
                    this.value.toUpperCase();
        
            }
        );
        
        
        proxyEmpIdInput.addEventListener(
            "blur",
            function () {
        
                const empId =
                    inputField.value
                        .trim()
                        .toUpperCase();
        
                const proxyEmpId =
                    proxyEmpIdInput.value
                        .trim()
                        .toUpperCase();
        
                inputField.value =
                    empId;
        
                proxyEmpIdInput.value =
                    proxyEmpId;
        
        
                // ---------------------------------------------
                // 代報人工號等於報餐人工號
                // ---------------------------------------------
        
                if (
                    proxyEmpId !== "" &&
                    empId !== "" &&
                    proxyEmpId === empId
                ) {
        
                    status.style.color =
                        "#dc3545";
        

                    alert(
                        " ❌ 為自己報餐時，不需填寫此欄！"
                    );
        
                    proxyEmpIdInput.value = "";
        
                    proxyEmpIdInput.focus();
                
                        }
        
            }
        );
        
        // =================================================
        // 工號輸入內容改變時清除目前員工的資料
        // =================================================

        inputField.addEventListener(
            "input",
            function () {
        
        
                // 只要工號被修改，就清除原本員工資料
                nameInput.value = "";
        
                companySelect.value = "";
        
                unitSelect.value = "";
        
                // 清除代報人工號
                proxyEmpIdInput.value = "";
        
                // 清除狀態訊息
                status.innerHTML = "";
        
            }
        );
        
                
        
        // =================================================
        // 工號查詢員工資料
        // =================================================
        
        inputField.addEventListener(
            "blur",
            async function () {
        
                const empId =
                    inputField.value
                        .trim()
                        .toUpperCase();
        
        
                inputField.value =
                    empId;


        // =================================================
        // 沒有工號，不查詢
        // =================================================

        if (!empId) {

            return;

        }


        // =================================================
        // 顯示「正在查詢」視窗
        // =================================================

        const loadingOverlay =
            document.getElementById(
                "loadingOverlay"
            );

        const loadingText =
            document.getElementById(
                "loadingText"
            );


        loadingText.innerText =
            "正在查詢員工資料，請稍候...";


        loadingOverlay.style.display =
            "flex";


        // =================================================
        // 顯示狀態
        // =================================================

        status.style.color =
            "#666";

        status.innerHTML =
            "⏳ 正在查詢員工資料...";


        try {

            // =================================================
            // ⭐ 保留原本成功的 GET 查詢方式
            // =================================================

            const response =
                await fetch(
                    GOOGLE_SCRIPT_URL +
                    "?employeeId=" +
                    encodeURIComponent(
                        empId
                    )
                );


            const result =
                await response.json();


            console.log(
                "員工查詢結果：",
                result
            );


            // =================================================
            // 查詢完成
            // =================================================

            if (!result.success) {

                // ---------------------------------------------
                // 查詢失敗
                // ---------------------------------------------

                nameInput.value =
                    "";

                companySelect.value =
                    "";

                unitSelect.value =
                    "";


                // 清除代報人工號
                proxyEmpIdInput.value =
                    "";


                // 關閉查詢視窗
                loadingOverlay.style.display =
                    "none";


                status.style.color =
                    "#dc3545";

                status.innerHTML =
                    "❌ " +
                    (
                        result.message ||
                        "查無此員工工號"
                    );

                alert(
                    "❌ 查無此員工工號！\n\n請確認您輸入的工號是否正確。"
                );


                return;

            }


            // =================================================
            // 查詢成功
            // =================================================

            /*
             * 注意：
             * 你的 GAS 回傳格式是：
             *
             * result.employee.name
             * result.employee.company
             * result.employee.unit
             *
             * 不是：
             *
             * result.name
             */

            nameInput.value =
                result.employee?.name ||
                "";

            companySelect.value =
                result.employee?.company ||
                "";

            unitSelect.value =
                result.employee?.unit ||
                "";


            // =================================================
            // ⭐ 查詢完成後清除代報人工號
            // =================================================

            proxyEmpIdInput.value =
                "";


            // =================================================
            // ⭐ 工號不記錄
            // =================================================

            localStorage.removeItem(
                "company_lunch_employee_id"
            );

            // =================================================
            // 關閉查詢視窗
            // =================================================

            loadingOverlay.style.display =
                "none";


            // =================================================
            // 顯示成功
            // =================================================

            status.style.color =
                "#28a745";

            status.innerHTML =
                "✅ 員工資料查詢成功";


        }


        catch (error) {

            console.error(
                "查詢員工資料失敗：",
                error
            );


            // =================================================
            // 發生錯誤
            // =================================================

            proxyEmpIdInput.value =
                "";


            // 關閉查詢視窗
            loadingOverlay.style.display =
                "none";


            status.style.color =
                "#dc3545";

            status.innerHTML =
                "❌ 無法取得員工資料，請稍後再試。";

        }

    }
);




        // =================================================
        // 午餐 / 晚餐背景
        // =================================================

        const whiteInput =
            document.getElementById(
                "white"
            );


        const blackInput =
            document.getElementById(
                "black"
            );


        whiteInput.addEventListener(
            "change",
            function () {
        
                if (this.checked) {
        
                    document.body.classList.add(
                        "white-mode"
                    );
        
                    document.body.classList.remove(
                        "dark-mode"
                    );
        
                }
        
            }
        );


        blackInput.addEventListener(
            "change",
            function () {
        
                if (this.checked) {
        
                    document.body.classList.add(
                        "dark-mode"
                    );
        
                    document.body.classList.remove(
                        "white-mode"
                    );
        
                }
        
            }
        );


        // =================================================
        // 日期格式
        // =================================================

        function formatLocalDate(date) {

            const year =
                date.getFullYear();


            const month =
                String(
                    date.getMonth() + 1
                ).padStart(
                    2,
                    "0"
                );


            const day =
                String(
                    date.getDate()
                ).padStart(
                    2,
                    "0"
                );


            return (
                year +
                "-" +
                month +
                "-" +
                day
            );

        }

        // =================================================
        // 報餐時間設定
        // =================================================
        
        const LUNCH_DEADLINE_HOUR = 9;
        
        const DINNER_DEADLINE_HOUR = 14;
        
        
        // =================================================
        // 取得目前台灣時間
        // =================================================
        
        function getTaiwanNow() {
        
            const now =
                new Date();
        
            const taiwanString =
                now.toLocaleString(
                    "en-US",
                    {
                        timeZone:
                            "Asia/Taipei"
                    }
                );
        
            return new Date(
                taiwanString
            );
        
        }


        // =================================================
        // 顯示目前時間
        // =================================================
        
        function updateCurrentTime() {
        
            const timeElement =
                document.getElementById(
                    "current-time"
                );
        
        
            if (!timeElement) {
        
                return;
        
            }
        
        
            const now =
                getTaiwanNow();
        
        
            const year =
                now.getFullYear();
        
        
            const month =
                String(
                    now.getMonth() + 1
                ).padStart(
                    2,
                    "0"
                );
        
        
            const day =
                String(
                    now.getDate()
                ).padStart(
                    2,
                    "0"
                );
        
        
            const hours =
                String(
                    now.getHours()
                ).padStart(
                    2,
                    "0"
                );
        
        
            const minutes =
                String(
                    now.getMinutes()
                ).padStart(
                    2,
                    "0"
                );
        
        
            const seconds =
                String(
                    now.getSeconds()
                ).padStart(
                    2,
                    "0"
                );
        
        
            timeElement.innerText =
                `🕐 目前時間：${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        
        }


        // =================================================
        // 檢查單日報餐時間
        // =================================================
        
        function checkSingleMealTime() {
        
            const dateInput =
                document.getElementById(
                    "single-date"
                );
        
        
            if (!dateInput) {
        
                return true;
        
            }
        
        
            const selectedDate =
                dateInput.value;
        
        
            // -------------------------------------------------
            // 沒選日期
            // -------------------------------------------------
        
            if (!selectedDate) {
        
                return true;
        
            }
        
        
            const now =
                getTaiwanNow();
        
        
            const today =
                formatLocalDate(
                    now
                );
        
        
            // -------------------------------------------------
            // 未來日期
            //
            // 不受當天截止時間限制
            // -------------------------------------------------
        
            if (
                selectedDate !== today
            ) {
                
                return true;
        
            }
        
        
            // -------------------------------------------------
            // 取得目前餐別
            // -------------------------------------------------
        
            const mealTime =
                document.querySelector(
                    'input[name="mealTime"]:checked'
                )?.value || "";
        
        
            const currentHour =
                now.getHours();
        
        
            const currentMinute =
                now.getMinutes();
        
        
            const currentTime =
                currentHour * 60 +
                currentMinute;
        
        
            // -------------------------------------------------
            // 午餐
            // 截止 09:00
            // -------------------------------------------------
        
            if (
                mealTime === "午餐"
            ) {
        
                const deadline =
                    LUNCH_DEADLINE_HOUR * 60;
        
        
                if (
                    currentTime >= deadline
                ) {
        
                    return false;
        
                }
        
            }
        
        
            // -------------------------------------------------
            // 晚餐
            // 截止 14:00
            // -------------------------------------------------
        
            if (
                mealTime === "晚餐"
            ) {
        
                const deadline =
                    DINNER_DEADLINE_HOUR * 60;
        
        
                if (
                    currentTime >= deadline
                ) {
        
                    return false;
        
                }
        
            }
        
        
            // -------------------------------------------------
            // 可以報餐
            // -------------------------------------------------
        
        
            return true;
        
        }
        

// =================================================
// 初始化日期
// 今天～未來30天
// =================================================

function initializeDates() {

    const today =
        new Date();


    // -------------------------------------------------
    // 開始日期：今天
    // -------------------------------------------------

    const startDate =
        new Date(
            today
        );


    // -------------------------------------------------
    // 結束日期：今天 + 30 天
    // -------------------------------------------------

    const endDate =
        new Date(
            today
        );

    endDate.setDate(
        endDate.getDate() + 30
    );


    const minStr =
        formatLocalDate(
            startDate
        );


    const maxStr =
        formatLocalDate(
            endDate
        );


    // =================================================
    // 單日報餐
    // =================================================

    singleDateInput.addEventListener(
        "change",
        function () {
    
            const selectedDate =
                this.value;
    
            const today =
                formatLocalDate(
                    new Date()
                );
    
            const maxDate =
                new Date();
    
            maxDate.setDate(
                maxDate.getDate() + 30
            );
    
            const maxDateStr =
                formatLocalDate(
                    maxDate
                );
    
    
            // -----------------------------------------
            // 選到今天以前
            // -----------------------------------------
    
            if (
                selectedDate < today
            ) {
    
                alert(
                    "❌ 報餐日期不能選擇今天以前的日期！"
                );
    
                this.value =
                    today;
    
                return;
    
            }
    
    
            // -----------------------------------------
            // 超過未來 30 天
            // -----------------------------------------
    
            if (
                selectedDate > maxDateStr
            ) {
    
                alert(
                    "❌ 報餐日期最多只能選擇今天起 30 天內！"
                );
    
                this.value =
                    maxDateStr;
    
                return;
    
            }
    
        }
    );

    singleDateInput.min =
        minStr;


    singleDateInput.max =
        maxStr;


    // 預設選擇今天
    singleDateInput.value =
        minStr;



    // =================================================
    // 多日報餐
    // =================================================

    const multiContainer =
        document.getElementById(
            "multi-date-list"
        );


    multiContainer.innerHTML =
        "";


    let tempDate =
        new Date(
            startDate
        );


    while (
        tempDate <= endDate
    ) {


        const dateStr =
            formatLocalDate(
                tempDate
            );


        const weekDay =
            [
                "日",
                "一",
                "二",
                "三",
                "四",
                "五",
                "六"
            ][
                tempDate.getDay()
            ];


        const label =
            document.createElement(
                "label"
            );


        label.className =
            "date-item";


        label.innerHTML = `

            <input
                type="checkbox"
                name="multi-dates"
                value="${dateStr}"
            >

            ${dateStr}
            (${weekDay})

        `;


        multiContainer.appendChild(
            label
        );


        // 下一天
        tempDate.setDate(
            tempDate.getDate() + 1
        );

    }


        // =================================================
        // 餐點統計日期
        // 今天～未來30天
        // =================================================
        
        const statisticsDate =
            document.getElementById(
                "statisticsDate"
            );
        
        if (statisticsDate) {
        
            statisticsDate.min =
                minStr;
        
            statisticsDate.max =
                maxStr;
        
            statisticsDate.value =
                minStr;
        
        }


}






        // =================================================
        // 分頁
        // =================================================

        function switchTab(mode) {


            currentMode =
                mode;


            document
                .querySelectorAll(
                    ".tab-btn"
                )
                .forEach(
                    btn => {

                        btn.classList.remove(
                            "active"
                        );

                    }
                );


            document
                .querySelectorAll(
                    ".tab-btn"
                )
                .forEach(
                    btn => {

                        if (
                            (
                                mode === "single" &&
                                btn.innerText.includes(
                                    "單日報餐"
                                )
                            )
                            ||
                            (
                                mode === "multi" &&
                                btn.innerText.includes(
                                    "多日報餐"
                                )
                            )
                        ) {

                            btn.classList.add(
                                "active"
                            );

                        }

                    }
                );


            document
                .querySelectorAll(
                    ".tab-content"
                )
                .forEach(
                    content => {

                        content.classList.remove(
                            "active"
                        );

                    }
                );


            const targetTab =
                document.getElementById(
                    "tab-" + mode
                );


            if (targetTab) {

                targetTab.classList.add(
                    "active"
                );

            }


            status.innerHTML =
                "";

        }

        
        // =================================================
        // 查詢條件：用餐時段
        // 全部 / 午餐 / 晚餐
        // =================================================
        
        function selectQueryMealTime(mealTime) {
        
        // ---------------------------------------------
        // 設定實際查詢值
        // ---------------------------------------------
        
        const mealTimeInput =
            document.getElementById(
                "queryMealTime"
            );
        
        if (mealTimeInput) {
        
            mealTimeInput.value =
                mealTime;
        
        }
        
        
        // ---------------------------------------------
        // 更新按鈕樣式
        // ---------------------------------------------
        
        document
            .querySelectorAll(
                ".query-meal-btn"
            )
            .forEach(
                function(button) {
        
                    button.classList.remove(
                        "active"
                    );
        
                }
            );
        
        
        const selectedButton =
            document.querySelector(
                '.query-meal-btn[data-meal-time="' +
                mealTime +
                '"]'
            );
        
        
        if (selectedButton) {
        
            selectedButton.classList.add(
                "active"
            );
        
        }
        
        
        }

        // =================================================
        // 檢查是否選到「週日晚餐」
        // =================================================
        
        function hasSundayDinner(selectedDates, mealTime) {
        
            if (mealTime !== "晚餐") {
                return false;
            }
        
            return selectedDates.some(
                function(dateString) {
        
                    const date =
                        new Date(
                            dateString + "T00:00:00"
                        );
        
                    return date.getDay() === 0;
        
                }
            );
        
        }



        // =================================================
        // 取得選擇日期
        // =================================================

        function getSelectedDates() {


            const dates = [];


            if (
                currentMode === "single"
            ) {


                const date =
                    document
                        .getElementById(
                            "single-date"
                        )
                        .value;


                if (date) {

                    dates.push(
                        date
                    );

                }

            }

            else {


                document
                    .querySelectorAll(
                        'input[name="multi-dates"]:checked'
                    )
                    .forEach(
                        checkbox => {

                            dates.push(
                                checkbox.value
                            );

                        }
                    );

            }


            return dates;

        }



        // =================================================
        // 報餐
        // =================================================

        window.submitOrder =
            async function () {


                // -------------------------------------------------
                // 檢查網址
                // -------------------------------------------------

                if (
                    !GOOGLE_SCRIPT_URL ||
                    GOOGLE_SCRIPT_URL.includes(
                        "請把你的"
                    )
                ) {

                    status.style.color =
                        "#dc3545";

                    status.innerHTML =
                        "❌ 尚未設定 Google Apps Script 網址。";

                    return;

                }



                // -------------------------------------------------
                // 取得資料
                // -------------------------------------------------

                const empId =
                    inputField.value
                        .trim()
                        .toUpperCase();


                const name =
                    nameInput.value
                        .trim();

                const proxyEmpId =
                    proxyEmpIdInput.value
                        .trim()
                        .toUpperCase();


                const company =
                    companySelect.value;


                const unit =
                    unitSelect.value;


                const mealTime =
                    document
                        .querySelector(
                            'input[name="mealTime"]:checked'
                        )
                        ?.value || "";


                const category =
                    document
                        .querySelector(
                            'input[name="category"]:checked'
                        )
                        ?.value || "";


                const selectedDates =
                    getSelectedDates();

        // =================================================
        // 週日晚餐禁止報餐
        // 單日、多日只要包含星期日
        // 整次報餐直接停止
        // =================================================
        
        if (
            hasSundayDinner(
                selectedDates,
                mealTime
            )
        ) {
        
            alert(
                "⚠️ 週日不提供晚餐！\n\n" +
                "您選擇的報餐日期包含星期日，" +
                "請重新選擇報餐日期或改選其他餐別。"
            );
        
            status.style.color =
                "#dc3545";
        
            status.innerHTML =
                "❌ 週日不提供晚餐，請重新選擇報餐日期或餐別。";
        
            return;
        
        }

        // -------------------------------------------------
        // 檢查當天報餐截止時間
        // -------------------------------------------------
        
        const now =
            getTaiwanNow();
        
        const today =
            formatLocalDate(now);
        
        const currentTime =
            now.getHours() * 60 +
            now.getMinutes();
        
        
        // =================================================
        // 過濾已經超過截止時間的「今天」
        // 未來日期不受影響
        // =================================================
        
        const validDates =
            selectedDates.filter(
                orderDate => {
        
                    // -----------------------------------------
                    // 未來日期
                    // 直接保留
                    // -----------------------------------------
        
                    if (
                        orderDate !== today
                    ) {
        
                        return true;
        
                    }
        
        
                    // -----------------------------------------
                    // 今天 + 午餐
                    // -----------------------------------------
        
                    if (
                        mealTime === "午餐" &&
                        currentTime >= 9 * 60
                    ) {
        
                        return false;
        
                    }
        
        
                    // -----------------------------------------
                    // 今天 + 晚餐
                    // -----------------------------------------
        
                    if (
                        mealTime === "晚餐" &&
                        currentTime >= 14 * 60
                    ) {
        
                        return false;
        
                    }
        
        
                    // -----------------------------------------
                    // 今天尚未超過截止時間
                    // -----------------------------------------
        
                    return true;
        
                }
            );
        
        
        // =================================================
        // 如果所有日期都不能報餐
        // =================================================
        
        if (
            validDates.length === 0
        ) {
        
            status.style.color =
                "#dc3545";
        
            if (
                mealTime === "午餐"
            ) {
        
                status.innerHTML =
                    "❌ 今日午餐已超過 09:00 截止時間，無法報餐。";
        
            }
            else {
        
                status.innerHTML =
                    "❌ 今日晚餐已超過 14:00 截止時間，無法報餐。";
        
            }
        
            return;
        
        }
        
        
        // =================================================
        // 如果有部分日期被排除
        // =================================================
        
        if (
            validDates.length <
            selectedDates.length
        ) {
        
            status.style.color =
                "#ff9800";
        
        }


                // -------------------------------------------------
                // 驗證
                // -------------------------------------------------

                if (!empId) {

                    status.style.color =
                        "#dc3545";

                    status.innerHTML =
                        "❌ 請先輸入您的員工代號！";

                    inputField.focus();

                    return;

                }


                if (!name) {

                    status.style.color =
                        "#dc3545";

                    status.innerHTML =
                        "❌ 請輸入您的姓名！";

                    nameInput.focus();

                    return;

                }


                if (!company) {

                    status.style.color =
                        "#dc3545";

                    status.innerHTML =
                        "❌ 請選擇公司！";

                    companySelect.focus();

                    return;

                }


                if (!unit) {

                    status.style.color =
                        "#dc3545";

                    status.innerHTML =
                        "❌ 請選擇單位！";

                    unitSelect.focus();

                    return;

                }


                if (
                    selectedDates.length === 0
                ) {

                    status.style.color =
                        "#dc3545";

                    status.innerHTML =
                        "❌ 請至少選擇一個報餐日期！";

                    return;

                }



                // -------------------------------------------------
                // 禁止重複按鈕
                // -------------------------------------------------

                submitBtn.disabled =
                    true;


                submitBtn.innerText =
                    "⏳ 傳送中...";


                status.style.color =
                    "#666";


                status.innerHTML =
                    "⏳ 正在傳送報餐資料...";

                // =================================================
                // 一次傳送全部日期
                // =================================================

                let successCount =
                    0;


                let failCount =
                    0;


                let resultMessages =
                    [];

                try {
                
                    const data = {
                
                        dates:
                            validDates,
                
                        mealTime:
                            mealTime,
                
                        category:
                            category,
                
                        employeeId:
                            empId,
                
                        name:
                            name,
                
                        company:
                            company,
                
                        unit:
                            unit,
                
                        proxyEmployeeId:
                            proxyEmpId
                
                    };
                
                
                    console.log(
                        "一次傳送報餐資料：",
                        data
                    );
                
                
                    const response =
                        await fetch(
                            GOOGLE_SCRIPT_URL,
                            {
                
                                method:
                                    "POST",
                
                                headers: {
                
                                    "Content-Type":
                                        "text/plain;charset=utf-8"
                
                                },
                
                                body:
                                    JSON.stringify(data)
                
                            }
                        );
                
                
                    const result =
                        await response.json();
                
                
                    console.log(
                        "Google 回應：",
                        result
                    );             

                // =================================================
                // 處理 GAS 回傳的每一天結果
                // =================================================
                
                if (
                    Array.isArray(result.results)
                ) {
                
                    result.results.forEach(
                        item => {
                
                            if (
                                item.success
                            ) {
                
                                resultMessages.push(`
                
                                    <div class="result-success">
                
                                        ✅ ${item.date}
                                        報餐成功
                
                                    </div>
                
                                `);
                
                            }
                
                            else {
                
                                resultMessages.push(`
                
                                    <div class="result-fail">
                
                                        ❌ ${item.date}
                                        報餐失敗：
                                        ${
                                            item.message ||
                                            "未知錯誤"
                                        }
                
                                    </div>
                
                                `);
                
                            }
                
                        }
                    );
                
                }
                
                
                // =================================================
                // 今天是否因截止時間被跳過
                // =================================================
                //
                // selectedDates = 使用者原本選的日期
                //
                // validDates = 實際送給 GAS 的日期
                //
                // 如果今天原本有選，但被 validDates 排除
                // 就代表今天因為超過截止時間而失敗
                //
                
                const skippedToday =
                    selectedDates.includes(today) &&
                    !validDates.includes(today);
                
                
                // =================================================
                // 截止時間造成的失敗數
                // =================================================
                
                const skippedFailCount =
                    skippedToday ? 1 : 0;
                
                
                // =================================================
                // 最終失敗總數
                // =================================================
                //
                // GAS 回報的失敗
                // +
                // 今天因截止時間被排除的失敗
                //
                
                const totalFailCount =
                    (result.failCount || 0) +
                    skippedFailCount;
                
                
                // =================================================
                // 最終成功數
                // =================================================
                
                const totalSuccessCount =
                    result.successCount || 0;
                
                
                // =================================================
                // 顏色
                // =================================================
                
                if (
                    totalFailCount === 0
                ) {
                
                    status.style.color =
                        "#28a745";
                
                }
                
                else if (
                    totalSuccessCount > 0
                ) {
                
                    status.style.color =
                        "#ff9800";
                
                }
                
                else {
                
                    status.style.color =
                        "#dc3545";
                
                }
                
                
                // =================================================
                // 顯示最後結果
                // =================================================
                
                status.innerHTML = `
                
                    <div class="status-title">
                
                        🎉 報餐處理完成
                
                    </div>
                
                
                    ${skippedToday ? `
                        <div style="
                            color:#dc3545;
                            text-align:center;
                            margin-bottom:12px;
                        ">
                            ⚠️ 今天因已超過報餐截止時間，無法報餐
                        </div>
                    ` : ""}
                
                
                    <div style="
                        text-align:center;
                        margin-bottom:12px;
                    ">
                
                        成功
                        ${result.successCount || 0}
                        天　
                        失敗
                        ${totalFailCount}
                        天
                
                    </div>


                // =================================================
                // 🎄 聖誕節：報餐完成觸發中央禮物開箱
                // =================================================
                
                if (
                    window.christmasEffectEnabled &&
                    !skippedToday &&
                    (result.successCount || 0) > 0
                ) {
                    showChristmasGift();
                }
                
                    ${resultMessages.join("")}
                
                `;
                
                } catch (error) {
                
                    console.error(
                        "報餐系統錯誤：",
                        error
                    );
                
                
                    status.style.color =
                        "#dc3545";
                
                    status.innerHTML =
                        "❌ 報餐處理失敗，請稍後再試。";
                
                }




                // -------------------------------------------------
                // 恢復按鈕
                // -------------------------------------------------

                finally {

                    submitBtn.disabled =
                        false;


                    submitBtn.innerText =
                        "🙋‍♂️ 我要報餐";

                }

            };


         // =================================================
         // 查詢日期區間限制
         // 可選：過去35天～未來30天
         // 預設：今天～未來30天
         // =================================================
        
        function initializeQueryDates() {
        
            const startInput =
                document.getElementById("queryStartDate");
        
            const endInput =
                document.getElementById("queryEndDate");
        
        
            if (!startInput || !endInput) {
                return;
            }
        
        
            // -------------------------------------------------
            // 今天
            // -------------------------------------------------
        
            const today = new Date();
        
            const todayStr =
                formatLocalDate(today);
        
        
            // -------------------------------------------------
            // 今天 - 35 天
            // -------------------------------------------------
        
            const minDate = new Date(today);
        
            minDate.setDate(
                minDate.getDate() - 35
            );
        
            const minDateStr =
                formatLocalDate(minDate);
        
        
            // -------------------------------------------------
            // 今天 + 30 天
            // -------------------------------------------------
        
            const maxDate = new Date(today);
        
            maxDate.setDate(
                maxDate.getDate() + 30
            );
        
            const maxDateStr =
                formatLocalDate(maxDate);
        
        
            // -------------------------------------------------
            // 設定日曆可選範圍
            // -------------------------------------------------
        
            startInput.min = minDateStr;
            startInput.max = maxDateStr;
        
            endInput.min = minDateStr;
            endInput.max = maxDateStr;
        
        
            // -------------------------------------------------
            // 預設日期
            // 起始：今天
            // 結束：未來30天
            // -------------------------------------------------
        
            startInput.value = todayStr;
            endInput.value = maxDateStr;
        
        
            // =================================================
            // 起始日期變更
            // =================================================
        
            startInput.addEventListener(
                "change",
                function () {
        
                    const selectedDate = this.value;
        
        
                    if (selectedDate > maxDateStr) {
        
                        alert(
                            "❌ 查詢日期不能超過未來30天！"
                        );
        
                        this.value = todayStr;
                        return;
                    }
        
        
                    if (selectedDate < minDateStr) {
        
                        alert(
                            "❌ 查詢日期不能早於過去35天！"
                        );
        
                        this.value = minDateStr;
                        return;
                    }
        
        
                    if (
                        endInput.value &&
                        selectedDate > endInput.value
                    ) {
        
                        alert(
                            "❌ 起始日期不能晚於結束日期！"
                        );
        
                        this.value = endInput.value;
        
                    }
        
                }
            );
        
        
            // =================================================
            // 結束日期變更
            // =================================================
        
            endInput.addEventListener(
                "change",
                function () {
        
                    const selectedDate = this.value;
        
        
                    if (selectedDate > maxDateStr) {
        
                        alert(
                            "❌ 查詢日期不能超過未來30天！"
                        );
        
                        this.value = maxDateStr;
                        return;
                    }
        
        
                    if (selectedDate < minDateStr) {
        
                        alert(
                            "❌ 查詢日期不能早於過去35天！"
                        );
        
                        this.value = minDateStr;
                        return;
                    }
        
        
                    if (
                        startInput.value &&
                        selectedDate < startInput.value
                    ) {
        
                        alert(
                            "❌ 結束日期不能早於起始日期！"
                        );
        
                        this.value = startInput.value;
        
                    }
        
                }
            );
        
        }





        // =================================================
        // Service Worker
        // =================================================

        if (
            "serviceWorker" in navigator
        ) {


            navigator.serviceWorker
                .register(
                    "/wuci-lunch/sw.js"
                )
                .catch(
                    err => {

                        console.log(
                            "Service Worker 註冊失敗：",
                            err
                        );

                    }
                );

        }



        // =================================================
        // 網頁載入
        // =================================================

        document.addEventListener(
            "DOMContentLoaded",
            function () {
        
                initializeDates();

                initializeQueryDates();
    
                initializeQueryCompanyAuth();
        
                loadMenu();
        
            }
        );

        // =================================================
        // 目前時間即時更新
        // =================================================
        
        setInterval(
            function () {
        
                updateCurrentTime();
        
            },
            1000
        );

        // =================================================
        // 查詢結果分頁
        // =================================================
        
        const QUERY_PAGE_SIZE = 20;
        
        let queryResults = [];
        
        let queryCurrentPage = 1;

        // =================================================
        // 查詢報餐
        // =================================================
        
        async function queryOrders() {
        
            const employeeId =
                document
                    .getElementById("queryEmployeeId")
                    .value
                    .trim()
                    .toUpperCase();
        
            const company =
                document
                    .getElementById("queryCompany")
                    .value
                    .trim();

            const mealTime =
                document
                    .getElementById("queryMealTime")
                    .value;
        
            const startDate =
                document
                    .getElementById("queryStartDate")
                    .value;
        
            const endDate =
                document
                    .getElementById("queryEndDate")
                    .value;
        
        
            const resultBox =
                document.getElementById(
                    "queryResult"
                );


                // =================================================
                // 工號／公司至少要填寫一個
                // =================================================
                
                if (!employeeId && !company) {
                
                    resultBox.innerHTML = `
                        <div class="result-fail">
                            ❌ 請輸入員工工號或公司名稱！
                        </div>
                    `;
                
                    return;
                
                }
        
            resultBox.innerHTML =
                "⏳ 查詢中，請稍候...";
        
        
            try {
    

                const url =
                    GOOGLE_SCRIPT_URL +
                    "?action=queryOrders" +
                    "&employeeId=" +
                    encodeURIComponent(employeeId) +
                    "&company=" +
                    encodeURIComponent(company) +
                    "&mealTime=" +
                    encodeURIComponent(mealTime) +
                    "&startDate=" +
                    encodeURIComponent(startDate) +
                    "&endDate=" +
                    encodeURIComponent(endDate);
        
        
                const response =
                    await fetch(url);
        
        
                const result =
                    await response.json();
        
        
                console.log(
                    "報餐查詢結果：",
                    result
                );
        
        
                if (!result.success) {
        
                    resultBox.innerHTML =
                        `
                        <div class="result-fail">
                            ❌ ${
                                result.message ||
                                "查詢失敗"
                            }
                        </div>
                        `;
        
                    return;
        
                }
        
        
                if (
                    !Array.isArray(result.results) ||
                    result.results.length === 0
                ) {
        
                    resultBox.innerHTML =
                        `
                        <div class="hint">
                            查無符合條件的報餐資料
                        </div>
                        `;
        
                    return;
        
                }
        
        
        // =================================================
        // 儲存查詢結果
        // =================================================
        
        queryResults =
            result.results;
        
        
        // =================================================
        // 回到第 1 頁
        // =================================================
        
        queryCurrentPage = 1;
        
        
        // =================================================
        // 顯示第 1 頁
        // =================================================
        
        renderQueryResults();
        
        // 建立 Excel 下載按鈕
                    
        const resultBox = document.getElementById("queryResult");        
        const downloadButton = document.createElement("button");        
        downloadButton.type = "button";
        downloadButton.className = "query-excel-btn";
        downloadButton.innerHTML = "<span>⬇</span> 匯出 Excel";
        downloadButton.onclick = downloadQueryOrdersExcel;
        
        // 放在查詢結果最上方
        const toolbar = document.createElement("div");
        toolbar.className = "query-export-toolbar";
        toolbar.appendChild(downloadButton);
        
        resultBox.prepend(toolbar);
        
        
            }
        
            catch (error) {
        
                console.error(
                    "查詢報餐失敗：",
                    error
                );
        
        
                resultBox.innerHTML =
                    `
                    <div class="result-fail">
                        ❌ 無法取得報餐資料，請稍後再試。
                    </div>
                    `;
        
            }
        
        }

        // =================================================
        // 查詢結果：顯示指定頁面
        // 每頁最多 40 筆
        // =================================================
        
        function renderQueryResults() {
        
            const resultBox =
                document.getElementById(
                    "queryResult"
                );
        
        
            if (!resultBox) {
        
                return;
        
            }
        
        
            // =================================================
            // 沒有資料
            // =================================================
        
            if (
                !Array.isArray(queryResults) ||
                queryResults.length === 0
            ) {
        
                resultBox.innerHTML = `
                    <div class="hint">
                        查無符合條件的報餐資料
                    </div>
                `;
        
                return;
        
            }
        
        
            // =================================================
            // 計算總頁數
            // =================================================
        
            const totalPages =
                Math.ceil(
                    queryResults.length /
                    QUERY_PAGE_SIZE
                );
        
        
            // =================================================
            // 防止頁碼超出範圍
            // =================================================
        
            if (
                queryCurrentPage < 1
            ) {
        
                queryCurrentPage = 1;
        
            }
        
        
            if (
                queryCurrentPage > totalPages
            ) {
        
                queryCurrentPage =
                    totalPages;
        
            }
        
        
            // =================================================
            // 計算目前頁面的資料範圍
            // =================================================
        
            const startIndex =
                (
                    queryCurrentPage - 1
                ) *
                QUERY_PAGE_SIZE;
        
        
            const endIndex =
                Math.min(
                    startIndex +
                    QUERY_PAGE_SIZE,
                    queryResults.length
                );
        
        
            const pageResults =
                queryResults.slice(
                    startIndex,
                    endIndex
                );
        
        
            // =================================================
            // 建立表格
            // =================================================
        
                let html = `
                    <div class="query-table-wrapper">
        
                    <table class="query-table">
        
                        <thead>
        
                            <tr>
                                <th>狀態</th>
                                <th>報餐日期</th>
                                <th>工號</th>
                                <th>姓名</th>
                                <th>公司</th>
                                <th>單位</th>
                                <th>餐別</th>
                                <th>葷素別</th>
                                <th>代報人</th>
                                <th>報餐時間</th>       
                            </tr>
        
                        </thead>
        
                        <tbody>
        
            `;
        
        
            // =================================================
            // 顯示目前頁面的資料
            // =================================================
        
            pageResults.forEach(
                function(item) {
        
                    let statusHtml = "";
        
        
                    // =================================================
                    // J欄 O = 可取消
                    // =================================================
        
                    if (
                        item.status === "O"
                    ) {
        
                        statusHtml = `
        
                            <button
                                type="button"
                                class="cancel-order-btn"
                                onclick="cancelOrder(
                                    '${item.rowNumber}',
                                    '${item.orderDate}',
                                    '${item.employeeId}',
                                    '${item.mealTime}'
                                )"
                            >
                                可取消
                            </button>
        
                        `;
        
                    }
        
        
                    // =================================================
                    // J欄 X = 不可取消
                    // =================================================
        
                    else if (
                        item.status === "X"
                    ) {
        
                        statusHtml = `
        
                            <span
                                class="status-disabled"
                                title="此筆報餐目前不可取消"
                            >
                                不可取消
                            </span>
        
                        `;
        
                    }
        
        
                    // =================================================
                    // 其他狀態
                    // =================================================
        
                    else {
        
                        statusHtml =
                            item.status || "";
        
                    }
        
        
                    html += `
        
                        <tr>

                            <td>
                                ${statusHtml}
                            </td>
        
                            <td>
                                ${item.orderDate || ""}
                            </td>
        
                            <td>
                                ${item.employeeId || ""}
                            </td>
        
                            <td>
                                ${item.name || ""}
                            </td>
        
                            <td>
                                ${item.company || ""}
                            </td>
        
                            <td>
                                ${item.unit || ""}
                            </td>
        
                            <td>
                                ${item.mealTime || ""}
                            </td>
        
                            <td>
                                ${item.category || ""}
                            </td>
        
                            <td>
                                ${
                                    item.proxyEmployeeId ||
                                    "本人"
                                }
                            </td>
        
                            <td>
                                ${item.orderTime || ""}
                            </td>      
        
                        </tr>
        
                    `;
        
                }
            );
        
        
            html += `
        
                        </tbody>
        
                    </table>
        
                </div>

                <div class="query-result-count">
        
                    共
                    <strong>
                        ${queryResults.length}
                    </strong>
                    筆資料，
                    
                    顯示第
                    <strong>
                        ${startIndex + 1}
                    </strong>
                    -
                    <strong>
                        ${endIndex}
                    </strong>
                    筆
        
                </div>
        
        
                <!-- =================================================
                     分頁按鈕
                ================================================== -->
        
                <div class="query-pagination">
        
                    <button
                        type="button"
                        class="query-page-btn"
                        onclick="changeQueryPage(-1)"
                        ${queryCurrentPage <= 1 ? "disabled" : ""}
                    >
                        ‹ 上一頁
                    </button>
        
        
                    <div class="query-page-info">
        
                        第
                        <strong>
                            ${queryCurrentPage}
                        </strong>
                        /
                        ${totalPages}
                        頁
        
                    </div>
        
        
                    <button
                        type="button"
                        class="query-page-btn"
                        onclick="changeQueryPage(1)"
                        ${
                            queryCurrentPage >= totalPages
                                ? "disabled"
                                : ""
                        }
                    >
                        下一頁 ›
                    </button>
        
                </div>
        
            `;
        
        
            resultBox.innerHTML =
                html;
        
        }


        // =================================================
        // 查詢結果：切換頁面
        // direction = -1 上一頁
        // direction = 1  下一頁
        // =================================================
        
        function changeQueryPage(
            direction
        ) {
        
            const totalPages =
                Math.ceil(
                    queryResults.length /
                    QUERY_PAGE_SIZE
                );
        
        
            const newPage =
                queryCurrentPage +
                direction;
        
        
            // =================================================
            // 防止超出頁數
            // =================================================
        
            if (
                newPage < 1 ||
                newPage > totalPages
            ) {
        
                return;
        
            }
        
        
            // =================================================
            // 更新目前頁碼
            // =================================================
        
            queryCurrentPage =
                newPage;
        
        
            // =================================================
            // 重新顯示
            // =================================================
        
            renderQueryResults();
        
        
            // =================================================
            // 回到查詢結果頂端
            // =================================================
        
            const resultBox =
                document.getElementById(
                    "queryResult"
                );
        
        
            if (resultBox) {
        
                resultBox.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
        
            }
        
        }



        
        // =================================================
        // 取消報餐
        // =================================================
        
        async function cancelOrder(
            rowNumber,
            orderDate,
            employeeId,
            mealTime
        ) {
        
            // ==========================================
            // 取得目前時間
            // ==========================================
        
            const now = new Date();
        
            const today =
                now.getFullYear() + "/" +
                String(now.getMonth() + 1).padStart(2, "0") + "/" +
                String(now.getDate()).padStart(2, "0");
        
            const currentMinutes =
                now.getHours() * 60 + now.getMinutes();
        
            const normalizedOrderDate = String(orderDate || "")
                .trim()
                .replace(/-/g, "/");
        
            const normalizedToday = today;

            // ==========================================
            // 過去日期：禁止取消
            // ==========================================
                
            if (
                normalizedOrderDate < normalizedToday
            ) {                
                alert(
                    "⚠️ 過去日期的報餐已無法取消！\n\n" +
                    "僅能取消今天或未來日期的報餐。"
                );    
                 return;
            }
        
            const normalizedMealTime = String(mealTime || "")
                .trim()
                .replace(/\s/g, "");
        
            // ==========================================
            // 當天午餐：09:00 起禁止取消
            // ==========================================
        
            if (
                normalizedOrderDate === normalizedToday &&
                normalizedMealTime.includes("午餐") &&
                currentMinutes >= 540
            ) {
        
                alert(
                    "⚠️ 已超過午餐取消期限！\n\n" +
                    "當天午餐只能在上午 09:00 前取消。"
                );
        
                return;
            }
        
            // ==========================================
            // 當天晚餐：14:00 起禁止取消
            // ==========================================
        
            if (
                normalizedOrderDate === normalizedToday &&
                normalizedMealTime.includes("晚餐") &&
                currentMinutes >= 840
            ) {
        
                alert(
                    "⚠️ 已超過晚餐取消期限！\n\n" +
                    "當天晚餐只能在下午 14:00 前取消。"
                );
        
                return;
            }
        
            // ==========================================
            // 確認取消
            // ==========================================
        
            const confirmCancel = confirm(
                "⚠️ 確定要取消這筆報餐嗎？\n\n" +
                "報餐日期：" + orderDate + "\n" +
                "工號：" + employeeId + "\n" +
                "餐別：" + mealTime + "\n\n" +
                "取消後將無法復原。"
            );
        
            if (!confirmCancel) {
                return;
            }
        
            // ==========================================
            // 取得查詢結果區域
            // ==========================================
        
            const resultBox = document.getElementById("queryResult");
        
            resultBox.innerHTML = `
                <div class="hint">
                    ⏳ 正在取消報餐，請稍候...
                </div>
            `;
        
            try {
        
                // ==========================================
                // 建立取消 API
                // 改用日期 + 工號 + 餐別定位
                // 不再使用 rowNumber
                // ==========================================
        
                const params = new URLSearchParams({
        
                    action: "cancelOrder",
        
                    orderDate: String(orderDate).trim(),
        
                    employeeId: String(employeeId)
                        .trim()
                        .toUpperCase(),
        
                    mealTime: String(mealTime).trim()
        
                });
        
                const url =
                    GOOGLE_SCRIPT_URL + "?" + params.toString();
        
                console.log("取消報餐 API：", url);
        
                // ==========================================
                // 呼叫 Google Apps Script
                // ==========================================
        
                const response = await fetch(url);
        
                if (!response.ok) {
                    throw new Error(
                        "伺服器回應錯誤：" + response.status
                    );
                }
        
                const result = await response.json();
        
                console.log("取消報餐結果：", result);
        
                // ==========================================
                // 取消失敗
                // ==========================================
        
                if (!result.success) {
        
                    resultBox.innerHTML = `
                        <div class="result-fail">
                            ❌ ${
                                result.message || "取消報餐失敗"
                            }
                        </div>
                    `;
        
                    return;
                }
        
                // ==========================================
                // 取消成功
                // ==========================================
        
                alert("✅ 報餐已成功取消！");
        
                // ==========================================
                // 重新查詢
                // ==========================================
        
                await queryOrders();
        
            }
        
            catch (error) {
        
                console.error("取消報餐失敗：", error);
        
                resultBox.innerHTML = `
                    <div class="result-fail">
                        ❌ ${
                            error.message || "取消報餐失敗，請稍後再試。"
                        }
                    </div>
                `;
        
            }
        
        }


        
        // =================================================
        // 菜單
        // =================================================
        
        let menuData = [];        
        let thisWeekMenuData = [];
        let nextWeekMenuData = [];        
        let currentMenuWeek = "thisWeek";
        let thisWeekCompany = "";
        let nextWeekCompany = "";
        
        // =================================================
        // 載入菜單
        // 每次進入菜單頁面都重新讀取
        // =================================================
        
        async function loadMenu() {
        
            const menuCompany = document.getElementById("menuCompany");
            const menuList = document.getElementById("menuList");
            const menuStatus = document.getElementById("menuStatus");
        
            if (!menuCompany || !menuList) {
                console.error("找不到菜單 DOM 元件");
                return;
            }
        
            menuCompany.innerText = "正在載入菜單...";
        
            menuList.innerHTML = `
                <div class="hint">⏳ 正在讀取...</div>
            `;
        
            if (menuStatus) {
                menuStatus.innerText = "";
            }
        
            try {
        
                const response = await fetch(
                    GOOGLE_SCRIPT_URL + "?action=getMenu"
                );
        
                if (!response.ok) {
                    throw new Error("HTTP " + response.status);
                }
        
                const result = await response.json();
                console.log("GAS 菜單完整回傳：", result);
                console.log("本週公司：", result.thisWeekCompany);
                console.log("下週公司：", result.nextWeekCompany);
                    
        
                console.log("菜單資料：", result);
        
                if (!result.success) {
        
                    menuCompany.innerText = "";
        
                    menuList.innerHTML = `
                        <div class="result-fail">
                            ❌ ${escapeHtml(result.message || "菜單讀取失敗")}
                        </div>
                    `;
        
                    return;
                }
        
                thisWeekCompany = result.thisWeekCompany || "";
                nextWeekCompany = result.nextWeekCompany || "";
                menuCompany.innerText = thisWeekCompany;
        
                // 接收兩週菜單
                if (
                    !Array.isArray(result.thisWeek) ||
                    !Array.isArray(result.nextWeek)
                ) {
                    throw new Error(
                        "GAS 尚未回傳 thisWeek / nextWeek，請先更新後端 getMenu()"
                    );
                }
        
                thisWeekMenuData = result.thisWeek;
                nextWeekMenuData = result.nextWeek;
        
                // 預設顯示本週
                currentMenuWeek = "thisWeek";
                menuData = thisWeekMenuData;
        
                updateMenuWeekTabs();
                renderSevenDayMenu();
        
                if (menuStatus) {
                    menuStatus.innerText = "菜單資料已更新";
                }
        
            } catch (error) {
        
                console.error("載入菜單失敗：", error);
        
                menuCompany.innerText = "";
        
                menuList.innerHTML = `
                    <div class="result-fail">
                        ❌ 無法取得菜單資料
                        <br>
                        <small>${escapeHtml(error.message || "")}</small>
                    </div>
                `;
        
                if (menuStatus) {
                    menuStatus.innerText = "";
                }
            }
        }

        function switchMenuWeek(week) {
        
            if (week !== "thisWeek" && week !== "nextWeek") {
                return;
            }
        
            currentMenuWeek = week;

                const menuCompany = document.getElementById("menuCompany");

                if (menuCompany) {
                    menuCompany.innerText =
                        week === "thisWeek"
                            ? window.thisWeekCompany
                            : window.nextWeekCompany;
                }
        
            menuData = week === "thisWeek"
                ? thisWeekMenuData
                : nextWeekMenuData;
        
            updateMenuWeekTabs();
            renderSevenDayMenu();

        }
        
        
        function updateMenuWeekTabs() {
        
            const thisWeekTab = document.getElementById("menuThisWeekTab");
            const nextWeekTab = document.getElementById("menuNextWeekTab");

        
            if (thisWeekTab) {
                thisWeekTab.classList.toggle(
                    "active",
                    currentMenuWeek === "thisWeek"
                );
            }
        
            if (nextWeekTab) {
                nextWeekTab.classList.toggle(
                    "active",
                    currentMenuWeek === "nextWeek"
                );
            }
        }
        
        
        
        // =================================================
        // 顯示
        // =================================================
        
        
        function renderSevenDayMenu() {
        
            const menuList =
                document.getElementById("menuList");

            const menuCompany =
                document.getElementById("menuCompany");
        
            if (menuCompany) {
        
                menuCompany.innerText =
                    currentMenuWeek === "nextWeek"
                        ? nextWeekCompany
                        : thisWeekCompany;
        
            }    
        
        
            if (!menuList) {
        
                console.error(
                    "❌ 找不到 menuList"
                );
        
                return;
        
            }
        
        
            // =================================================
            // 確認是否有資料
            // =================================================
        
            if (
                !Array.isArray(menuData) ||
                menuData.length === 0
            ) {
        
                menuList.innerHTML = `
                    <div class="menu-empty">
                        目前沒有菜單資料
                    </div>
                `;
        
                return;
        
            }
        
        
            // =================================================
            // 找出所有分類
            //
            // 主食
            // 配菜
            // 甜湯
            // 鹹湯
            // 副食
            // =================================================
        
            const categories = [];
        
        
            menuData.forEach(
                function(day) {
        
                    if (
                        !Array.isArray(day.items)
                    ) {
        
                        return;
        
                    }
        
        
                    day.items.forEach(
                        function(item) {
        
                            const category =
                                (
                                    item.category ||
                                    "其他"
                                ).trim();
        
        
                            if (
                                !categories.includes(
                                    category
                                )
                            ) {
        
                                categories.push(
                                    category
                                );
        
                            }
        
                        }
                    );
        
                }
            );
        
        
            // =================================================
            // 建立表格
            // =================================================
        
            let html = `
        
                <table class="menu-table">
        
                    <thead>
        
                        <tr>
        
                            <th class="menu-category-column">
                                餐點
                            </th>
        
            `;
        
        
            // =================================================
            // 七天日期
            // =================================================
        
            menuData.forEach(
                function(day) {
        
                    html += `
        
                        <th>
        
                            <div class="menu-table-date">
                                ${day.date || ""}
                            </div>
        
                            <div class="menu-table-week">
                                ${day.week || ""}
                            </div>
        
                        </th>
        
                    `;
        
                }
            );
        
        
            html += `
        
                        </tr>
        
                    </thead>
        
                    <tbody>
        
            `;
        
        
            // =================================================
            // 每一個分類
            // =================================================
        
            categories.forEach(
                function(category) {
        
        
                    // =================================================
                    // 找出「所有天數」中，
                    // 這個分類最多有幾筆
                    //
                    // 例如：
                    //
                    // 主食：
                    // 星期一 2筆
                    // 星期二 1筆
                    // 星期三 2筆
                    //
                    // 那這一列就會以最多筆數來顯示
                    // =================================================
        
                    let maxItemCount = 1;
        
        
                    menuData.forEach(
                        function(day) {
        
                            if (
                                !Array.isArray(day.items)
                            ) {
        
                                return;
        
                            }
        
        
                            const items =
                                day.items.filter(
                                    function(item) {
        
                                        return (
                                            (
                                                item.category ||
                                                "其他"
                                            ).trim() ===
                                            category
                                        );
        
                                    }
                                );
        
        
                            if (
                                items.length >
                                maxItemCount
                            ) {
        
                                maxItemCount =
                                    items.length;
        
                            }
        
                        }
                    );
        
        
                    // =================================================
                    // 建立分類列
                    //
                    // 每一個分類可能需要多列
                    // =================================================
        
                    for (
                        let rowIndex = 0;
                        rowIndex < maxItemCount;
                        rowIndex++
                    ) {
        
        
                        html += `
        
                            <tr>
        
                        `;
        
        
                        // =================================================
                        // 左側分類
                        //
                        // 只有第一列顯示分類名稱
                        // =================================================
        
                        if (
                            rowIndex === 0
                        ) {
        
                            html += `
        
                                <td
                                    class="menu-row-category"
                                    rowspan="${maxItemCount}"
                                >
                                    ${category}
                                </td>
        
                            `;
        
                        }
        
        
                        // =================================================
                        // 每一天
                        // =================================================
        
                        menuData.forEach(
                            function(day) {
        
        
                                let foodName = "";
        
        
                                if (
                                    Array.isArray(day.items)
                                ) {
        
                                    const items =
                                        day.items.filter(
                                            function(item) {
        
                                                return (
                                                    (
                                                        item.category ||
                                                        "其他"
                                                    ).trim() ===
                                                    category
                                                );
        
                                            }
                                        );
        
        
                                    // -----------------------------------------
                                    // 取得目前這一列的菜色
                                    // -----------------------------------------
        
                                    if (
                                        items[rowIndex]
                                    ) {
        
                                        foodName =
                                            items[rowIndex].name ||
                                            "";
        
                                    }
        
                                }
        
        
                                // =================================================
                                // 顯示菜名
                                // =================================================
        
                                if (
                                    foodName &&
                                    foodName !== "-"
                                ) {
        
                                    html += `
        
                                        <td>
        
                                            <div class="menu-food-name">
                                                ${foodName}
                                            </div>
        
                                        </td>
        
                                    `;
        
                                }
        
                                else {
        
                                    html += `
        
                                        <td>
        
                                            <div class="menu-food-empty">
                                                ${
                                                    foodName === "-"
                                                        ? "-"
                                                        : ""
                                                }
                                            </div>
        
                                        </td>
        
                                    `;
        
                                }
        
                            }
                        );
        
        
                        html += `
        
                            </tr>
        
                        `;
        
                    }
        
                }
            );
        
        
            // =================================================
            // 結束表格
            // =================================================
        
            html += `
        
                    </tbody>
        
                </table>
        
            `;
        
        
            menuList.innerHTML =
                html;
        
        
            console.log(
                "✅ 七天菜單表格已完成渲染"
            );
        
        }


        // =================================================
        // 餐點統計權限驗證
        // =================================================
        
        async function hasMealStatisticsPermission() {
        
            // 從網址查詢字串取得權限碼
            // 支援 https://你的網域/?9999
            const params = new URLSearchParams(
                window.location.search
            );
        
            // 優先讀取 ?code=9999 或 ?account=9999
            // 若網址是單獨的 ?9999，則從原始查詢字串取得
            let code =
                params.get("code") ||
                params.get("account") ||
                "";
        
            if (!code) {
                code = window.location.search
                    .replace(/^\?/, "")
                    .split("&")[0]
                    .trim();
            }
        
            code = code.trim();
        
            console.log("目前網址權限碼：", code);
        
            if (!/^\d+$/.test(code)) {
                console.warn("網址權限碼格式錯誤");
                return false;
            }
        
            try {
        
                const url =
                    GOOGLE_SCRIPT_URL +
                    "?action=checkParameterStatisticsPermission" +
                    "&code=" +
                    encodeURIComponent(code);
        
                const response = await fetch(url);
                const result = await response.json();
        
                console.log("權限 API 回傳：", result);
        
                return (
                    response.ok &&
                    result.success === true &&
                    result.authorized === true
                );
        
            } catch (error) {
        
                console.error("權限驗證失敗：", error);
                return false;
        
            }
        }

        // =================================================
        // 餐點統計
        // 單日統計
        // =================================================
        
        async function getMealStatistics() {
        
            // 權限檢查：無權限就禁止查詢
        
            const authorized =
                await hasMealStatisticsPermission();
        
            if (!authorized) {
        
                alert("❌ 你無權限查詢餐點統計！");
        
                return;
            }
        
            const dateInput =
                document.getElementById(
                    "statisticsDate"
                );
        
            const resultBox =
                document.getElementById(
                    "mealStatisticsResult"
                );
        
            const statusBox =
                document.getElementById(
                    "mealStatisticsStatus"
                );
        
        
            if (
                !dateInput ||
                !resultBox
            ) {
        
                console.error(
                    "找不到餐點統計 DOM"
                );
        
                return;
        
            }
        
        
            const statisticsDate =
                dateInput.value;
        
        
            // =================================================
            // 日期檢查
            // =================================================
        
            if (!statisticsDate) {
        
                if (statusBox) {
        
                    statusBox.innerHTML = `
                        <div class="result-fail">
                            ❌ 請選擇統計日期
                        </div>
                    `;
        
                }
        
                return;
        
            }
        
        
            // =================================================
            // 顯示載入中
            // =================================================
        
            resultBox.innerHTML = `
                <div class="meal-stat-empty">
                    ⏳ 正在統計 ${statisticsDate} 的餐點資料...
                </div>
            `;
        
        
            if (statusBox) {
        
                statusBox.innerHTML = "";
        
            }
        
        
            try {
        
                // =================================================
                // 建立 API
                // =================================================
        
                const url =
                    GOOGLE_SCRIPT_URL +
                    "?action=getMealStatistics" +
                    "&date=" +
                    encodeURIComponent(
                        statisticsDate
                    );
        
        
                console.log(
                    "餐點統計 API：",
                    url
                );
        
        
                // =================================================
                // 呼叫 GAS
                // =================================================
        
                const response =
                    await fetch(
                        url
                    );
        
        
                if (!response.ok) {
        
                    throw new Error(
                        "HTTP " +
                        response.status
                    );
        
                }
        
        
                const result =
                    await response.json();
        
        
                console.log(
                    "餐點統計結果：",
                    result
                );
        
        
                // =================================================
                // GAS 失敗
                // =================================================
        
                if (
                    !result.success
                ) {
        
                    resultBox.innerHTML = `
                        <div class="meal-stat-empty">
                            ❌ ${
                                result.message ||
                                "餐點統計失敗"
                            }
                        </div>
                    `;
        
                    return;
        
                }
        
        
                // =================================================
                // 沒有資料
                // =================================================
        
                if (
                    !Array.isArray(
                        result.results
                    ) ||
                    result.results.length === 0
                ) {
        
                    resultBox.innerHTML = `
                        <div class="meal-stat-empty">
                            📭 ${statisticsDate}
                            查無餐點統計資料
                        </div>
                    `;
        
                    if (statusBox) {
        
                        statusBox.innerHTML = `
                            <div class="hint">
                                📅 統計日期：${statisticsDate}
                            </div>
                        `;
        
                    }
        
                    return;
        
                }
        
        
                // =================================================
                // 建立公司統計表格
                // =================================================

                // 儲存統計資料，供午餐／晚餐切換使用
                mealStatisticsResults = result.results;
                mealStatisticsTotal = result.total || null;
                
                // 預設顯示午餐統計
                currentMealStatisticsTab = "lunch";
                
                // 顯示統計介面
                renderMealStatistics();               
        
                // =================================================
                // 狀態
                // =================================================
        
                if (statusBox) {
        
                    statusBox.innerHTML = `
                        <div class="hint">                          　
                            🏢 共
                            <strong>${result.companyCount || result.results.length}</strong>
                            間公司
                        </div>
                    `;
        
                }
        
            }
        
        
            catch (error) {
        
                console.error(
                    "餐點統計失敗：",
                    error
                );
        
        
                resultBox.innerHTML = `
                    <div class="meal-stat-empty">
                        ❌ 無法取得餐點統計
                        <br>
                        <small>
                            ${
                                error.message ||
                                ""
                            }
                        </small>
                    </div>
                `;
        
            }
        
        }
        


        function createMealStatisticsTable(results, total, mealType) {
        
            const companies = Array.isArray(results) ? results : [];
            const isLunch = mealType === "lunch";
        
            const escape = value => escapeHtml(value ?? "");
        
            const num = value => {
                const n = Number(value);
                return Number.isFinite(n) ? n : 0;
            };
        
            // 只取目前餐別的欄位
            const meatKey = isLunch ? "lunchMeat" : "dinnerMeat";
            const vegetarianKey = isLunch ? "lunchVegetarian" : "dinnerVegetarian";
            const totalKey = isLunch ? "lunchTotal" : "dinnerTotal";
        
            const mealName = isLunch ? "午餐" : "晚餐";
            const titleClass = isLunch ? "lunch-header" : "dinner-header";
        
            let html = `
                <div class="meal-stat-table-wrapper">
                    <table class="meal-stat-table">
                        <thead>
                            <tr>
                                <th class="company-col">公司名稱</th>
                                <th class="${titleClass}">葷食</th>
                                <th class="${titleClass}">素食</th>
                                <th class="grand-header">合計</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
        
            // 各公司：只顯示目前餐別
            companies.forEach(item => {
                html += `
                    <tr>
                        <td class="company-name">
                            ${escape(item.company || "未設定公司")}
                        </td>
                        <td>${num(item[meatKey])}</td>
                        <td>${num(item[vegetarianKey])}</td>
                        <td class="row-grand-total">
                            ${num(item[totalKey])}
                        </td>
                    </tr>
                `;
            });
        
            // 全部公司合計：只統計目前餐別
            if (total) {
                html += `
                    <tr class="meal-stat-total-row">
                        <td class="company-name">全部公司合計</td>
                        <td>${num(total[meatKey])}</td>
                        <td>${num(total[vegetarianKey])}</td>
                        <td class="row-grand-total">
                            ${num(total[totalKey])}
                        </td>
                    </tr>
                `;
            }
        
            html += `
                        </tbody>
                    </table>
                </div>
            `;
        
            return html;
        }

        
        // =================================================
        // 公司統計 CARD
        // =================================================
        
        function createCompanyStatisticCard(
            item
        ) {
        
            const company =
                escapeHtml(
                    item.company || "未設定公司"
                );
        
        
            return `
        
                <div class="meal-stat-card">
        
                    <!-- 公司名稱 -->
        
                    <div class="meal-stat-company">
        
                        <span>
                            ${company}
                        </span>
        
                    </div>
        
        
                    <!-- ============================= -->
                    <!-- 午餐 -->
                    <!-- ============================= -->
        
                    <div class="meal-stat-section">
        
                        <div class="meal-stat-title lunch-title">
        
                            <span>🍱</span>
        
                            <span>午餐</span>
        
                        </div>
        
        
                        <div class="meal-stat-row">
        
        
                            <div class="meal-stat-item">
        
                                <div class="meal-stat-item-label">
                                    葷
                                </div>
        
                                <div class="meal-stat-item-value meat">
                                    ${item.lunchMeat || 0}
                                </div>
        
                            </div>
        
        
                            <div class="meal-stat-item">
        
                                <div class="meal-stat-item-label">
                                    素
                                </div>
        
                                <div class="meal-stat-item-value vegetarian">
                                    ${item.lunchVegetarian || 0}
                                </div>
        
                            </div>
        
        
                            <div class="meal-stat-item total">
        
                                <div class="meal-stat-item-label">
                                    合計
                                </div>
        
                                <div class="meal-stat-item-value">
                                    ${item.lunchTotal || 0}
                                </div>
        
                            </div>
        
        
                        </div>
        
                    </div>
        
        
        
                    <!-- ============================= -->
                    <!-- 晚餐 -->
                    <!-- ============================= -->
        
                    <div class="meal-stat-section">
        
                        <div class="meal-stat-title dinner-title">
        
                            <span>🍽️</span>
        
                            <span>晚餐</span>
        
                        </div>
        
        
                        <div class="meal-stat-row">
        
        
                            <div class="meal-stat-item">
        
                                <div class="meal-stat-item-label">
                                    葷
                                </div>
        
                                <div class="meal-stat-item-value meat">
                                    ${item.dinnerMeat || 0}
                                </div>
        
                            </div>
        
        
                            <div class="meal-stat-item">
        
                                <div class="meal-stat-item-label">
                                    素
                                </div>
        
                                <div class="meal-stat-item-value vegetarian">
                                    ${item.dinnerVegetarian || 0}
                                </div>
        
                            </div>
        
        
                            <div class="meal-stat-item total">
        
                                <div class="meal-stat-item-label">
                                    合計
                                </div>
        
                                <div class="meal-stat-item-value">
                                    ${item.dinnerTotal || 0}
                                </div>
        
                            </div>
        
        
                        </div>
        
                    </div>
        
        
        
                    <!-- ============================= -->
                    <!-- 公司總計 -->
                    <!-- ============================= -->
        
                    <div class="meal-stat-grand-total">
        
                        <div class="meal-stat-grand-total-label">
        
                            報餐數
        
                        </div>
        
                        <div class="meal-stat-grand-total-value">
        
                            ${item.total || 0}
        
                            <span class="meal-stat-unit">
                                份
                            </span>
        
                        </div>
        
                    </div>
        
                </div>
        
            `;
        
        }
        
        
        
        // =================================================
        // 全部合計 CARD
        // =================================================
        
        function createTotalStatisticCard(
            item
        ) {
        
            return `
        
                <div class="meal-stat-card total-card">
        
                    <!-- 標題 -->
        
                    <div class="meal-stat-company total-company">
        
                        <span>
                            📊 全部公司合計
                        </span>
        
                    </div>
        
        
                    <!-- ============================= -->
                    <!-- 午餐 -->
                    <!-- ============================= -->
        
                    <div class="meal-stat-section">
        
                        <div class="meal-stat-title lunch-title">
        
                            <span>🍱</span>
        
                            <span>午餐</span>
        
                        </div>
        
        
                        <div class="meal-stat-row">
        
        
                            <div class="meal-stat-item">
        
                                <div class="meal-stat-item-label">
                                    葷
                                </div>
        
                                <div class="meal-stat-item-value meat">
                                    ${item.lunchMeat || 0}
                                </div>
        
                            </div>
        
        
                            <div class="meal-stat-item">
        
                                <div class="meal-stat-item-label">
                                    素
                                </div>
        
                                <div class="meal-stat-item-value vegetarian">
                                    ${item.lunchVegetarian || 0}
                                </div>
        
                            </div>
        
        
                            <div class="meal-stat-item total">
        
                                <div class="meal-stat-item-label">
                                    合計
                                </div>
        
                                <div class="meal-stat-item-value">
                                    ${item.lunchTotal || 0}
                                </div>
        
                            </div>
        
        
                        </div>
        
                    </div>
        
        
        
                    <!-- ============================= -->
                    <!-- 晚餐 -->
                    <!-- ============================= -->
        
                    <div class="meal-stat-section">
        
                        <div class="meal-stat-title dinner-title">
        
                            <span>🍽️</span>
        
                            <span>晚餐</span>
        
                        </div>
        
        
                        <div class="meal-stat-row">
        
        
                            <div class="meal-stat-item">
        
                                <div class="meal-stat-item-label">
                                    葷
                                </div>
        
                                <div class="meal-stat-item-value meat">
                                    ${item.dinnerMeat || 0}
                                </div>
        
                            </div>
        
        
                            <div class="meal-stat-item">
        
                                <div class="meal-stat-item-label">
                                    素
                                </div>
        
                                <div class="meal-stat-item-value vegetarian">
                                    ${item.dinnerVegetarian || 0}
                                </div>
        
                            </div>
        
        
                            <div class="meal-stat-item total">
        
                                <div class="meal-stat-item-label">
                                    合計
                                </div>
        
                                <div class="meal-stat-item-value">
                                    ${item.dinnerTotal || 0}
                                </div>
        
                            </div>
        
        
                        </div>
        
                    </div>
        
        
        
                    <!-- ============================= -->
                    <!-- 全部總計 -->
                    <!-- ============================= -->
        
                    <div class="meal-stat-grand-total">
        
                        <div class="meal-stat-grand-total-value">
                            <span class="meal-stat-unit">
                                總報餐數：
                            </span>
        
                            ${item.total || 0}
        
                            <span class="meal-stat-unit">
                                份
                            </span>
        
                        </div>
        
                    </div>
        
                </div>
        
            `;
        
        }
        
        
        
        // =================================================
        // HTML 安全處理
        // =================================================
        
        function escapeHtml(
            value
        ) {
        
            return String(
                value || ""
            )
            .replace(
                /&/g,
                "&amp;"
            )
            .replace(
                /</g,
                "&lt;"
            )
            .replace(
                />/g,
                "&gt;"
            )
            .replace(
                /"/g,
                "&quot;"
            )
            .replace(
                /'/g,
                "&#039;"
            );
        
        }

        // =================================================
        // 查詢結果Excel下載
        // =================================================

        function downloadQueryOrdersExcel() {
        
            if (!Array.isArray(queryResults) || queryResults.length === 0) {
                alert("目前沒有可下載的報餐資料！");
                return;
            }
        
            const headers = [
                "報餐日期",
                "工號",
                "姓名",
                "公司",
                "單位",
                "餐別",
                "葷素別",
                "代報人",
                "報餐時間",
                "狀態"
            ];
        
            const rows = queryResults.map(item => [
                item.orderDate || "",
                item.employeeId || "",
                item.name || "",
                item.company || "",
                item.unit || "",
                item.mealTime || "",
                item.category || "",
                item.proxyEmployeeId || "本人",
                item.orderTime || "",
                item.status === "O"
                    ? "可取消"
                    : item.status === "X"
                        ? "不可取消"
                        : item.status || ""
            ]);
        
            const worksheet = XLSX.utils.aoa_to_sheet([
                headers,
                ...rows
            ]);
        
            // 設定 Excel 欄寬
            worksheet["!cols"] = [
                { wch: 14 },
                { wch: 14 },
                { wch: 12 },
                { wch: 20 },
                { wch: 18 },
                { wch: 12 },
                { wch: 12 },
                { wch: 14 },
                { wch: 20 },
                { wch: 12 }
            ];
        
            const workbook = XLSX.utils.book_new();
        
            XLSX.utils.book_append_sheet(
                workbook,
                worksheet,
                "報餐查詢"
            );
        
            const date = new Date().toLocaleDateString("sv-SE");
        
            XLSX.writeFile(
                workbook,
                `報餐查詢_${date}.xlsx`
            );
        }


        /* =================================================
           餐點統計：午餐／晚餐切換
        ================================================= */
        
        let mealStatisticsResults = [];
        let mealStatisticsTotal = null;
        
        // 預設顯示午餐
        let currentMealStatisticsTab = "lunch";
        
        
        /* =================================================
           顯示統計介面
        ================================================= */
        
        function renderMealStatistics() {
        
            const resultBox = document.getElementById(
                "mealStatisticsResult"
            );
        
            if (!resultBox) return;
        
            resultBox.innerHTML = `
                <div class="meal-stat-tab-container">
        
                    <div class="tab-buttons">
                        <button
                            type="button"
                            id="mealLunchTab"
                            class="tab-btn ${
                                currentMealStatisticsTab === "lunch" ? "active" : ""
                            }"
                            onclick="switchMealStatisticsTab('lunch')"
                        >
                            🍱 午餐統計
                        </button>
        
                        <button
                            type="button"
                            id="mealDinnerTab"
                            class="tab-btn ${
                                currentMealStatisticsTab === "dinner" ? "active" : ""
                            }"
                            onclick="switchMealStatisticsTab('dinner')"
                        >
                            🍽️ 晚餐統計
                        </button>
                    </div>
        
                    <div
                        id="mealLunchContent"
                        class="tab-content"
                        style="display: ${
                            currentMealStatisticsTab === "lunch"
                                ? "block"
                                : "none"
                        };"
                    >
                        ${createMealStatisticsTable(
                            mealStatisticsResults,
                            mealStatisticsTotal,
                            "lunch"
                        )}
                    </div>
        
                    <div
                        id="mealDinnerContent"
                        class="tab-content"
                        style="display: ${
                            currentMealStatisticsTab === "dinner"
                                ? "block"
                                : "none"
                        };"
                    >
                        ${createMealStatisticsTable(
                            mealStatisticsResults,
                            mealStatisticsTotal,
                            "dinner"
                        )}
                    </div>
        
                </div>
            `;
        }


        /* =================================================
           餐點統計專用切換
        ================================================= */
        
        function switchMealStatisticsTab(mealType) {
        
            if (mealType !== "lunch" && mealType !== "dinner") {
                return;
            }
        
            currentMealStatisticsTab = mealType;
        
            renderMealStatistics();
        }



        /* =================================================
           聖誕模式控制中心
        ================================================= */
        
        const ChristmasMode = {
        
            enabled: false,
        
            snowEnabled: false,
        
            snowTimer: null,
        
            // 開啟整個聖誕模式
            enable() {
        
                this.enabled = true;
        
                this.enableSnow();
        
            },
        
            // 關閉整個聖誕模式
            disable() {
        
                this.enabled = false;
        
                this.disableSnow();
        
            },
        
            // 開啟飄雪
            enableSnow() {
        
                if (!this.enabled) return;
        
                this.snowEnabled = true;
        
                const container =
                    document.getElementById("christmasSnow");
        
                if (!container) return;
        
                container.classList.add("active");
        
                this.disableSnowTimer();
        
                // 清除舊雪花
                container.innerHTML = "";
        
                // 產生雪花
                const snowCount =
                    window.innerWidth <= 600 ? 25 : 55;
        
                for (let i = 0; i < snowCount; i++) {
        
                    const snow =
                        document.createElement("div");
        
                    snow.className = "christmas-snow";
        
                    snow.textContent = "❄";
        
                    snow.style.left =
                        Math.random() * 100 + "%";
        
                    snow.style.fontSize =
                        (Math.random() * 12 + 10) + "px";
        
                    snow.style.opacity =
                        Math.random() * 0.6 + 0.3;
        
                    snow.style.animationDuration =
                        (Math.random() * 8 + 7) + "s";
        
                    snow.style.animationDelay =
                        -(Math.random() * 15) + "s";
        
                    container.appendChild(snow);
        
                }
        
            },
        
            // 關閉飄雪
            disableSnow() {
        
                this.snowEnabled = false;
        
                this.disableSnowTimer();
        
                const container =
                    document.getElementById("christmasSnow");
        
                if (container) {
        
                    container.classList.remove("active");
        
                    container.innerHTML = "";
        
                }
        
            },
        
            // 清除計時器
            disableSnowTimer() {
        
                if (this.snowTimer) {
        
                    clearInterval(this.snowTimer);
        
                    this.snowTimer = null;
        
                }
        
            }
        
        };
        
        
        /* =================================================
           手動控制函式
        ================================================= */
        
        // 開啟聖誕模式
        function enableChristmas() {
        
            ChristmasMode.enable();
        
        }
        
        // 關閉聖誕模式
        function disableChristmas() {
        
            ChristmasMode.disable();
        
        }
        
        // 單獨開啟飄雪
        function enableChristmasSnow() {
        
            ChristmasMode.enableSnow();
        
        }
        
        // 單獨關閉飄雪
        function disableChristmasSnow() {
        
            ChristmasMode.disableSnow();
        
        }
        
        
        /* =================================================
           🎄 聖誕節特效控制中心
        ================================================= */
        
        // OFF       = 全部關閉
        // SNOW      = 只有飄雪
        // CHRISTMAS = 飄雪 + 禮物開箱
        
        const CHRISTMAS_EFFECT_MODE = "OFF";
        
        
        /* =================================================
           全域變數
        ================================================= */
        
        let christmasSnowTimer = null;
        
        
        /* =================================================
           初始化聖誕特效
        ================================================= */
        
        function initChristmasEffect() {
        
            // 先清除舊特效
            stopChristmasEffect();
        
            // 關閉模式
            if (CHRISTMAS_EFFECT_MODE === "OFF") {
                return;
            }
        
            const container =
                document.getElementById("christmasSnow");
        
            if (!container) {
                return;
            }
        
            // 顯示飄雪容器
            container.style.display = "block";
        
            // 立即產生雪花
            createChristmasSnow();
        
            // 持續產生雪花
            christmasSnowTimer =
                setInterval(
                    createChristmasSnow,
                    350
                );
        
        }
        
        
        /* =================================================
           建立雪花
        ================================================= */
        
        function createChristmasSnow() {
        
            const container =
                document.getElementById("christmasSnow");
        
            if (!container) {
                return;
            }
        
            // 限制雪花數量
            if (container.childElementCount > 70) {
                return;
            }
        
            const snow =
                document.createElement("div");
        
            snow.className =
                "christmas-snowflake";
        
            snow.textContent = "❄";
        
            snow.style.left =
                Math.random() * 100 + "%";
        
            snow.style.fontSize =
                (10 + Math.random() * 16) + "px";
        
            snow.style.opacity =
                0.4 + Math.random() * 0.6;
        
            const duration =
                5 + Math.random() * 7;
        
            snow.style.animationDuration =
                duration + "s";
        
            container.appendChild(snow);
        
            setTimeout(function() {
        
                snow.remove();
        
            }, duration * 1000);
        
        }
        
        
        /* =================================================
           關閉全部聖誕特效
        ================================================= */
        
        function stopChristmasEffect() {
        
            // 停止雪花產生
            if (christmasSnowTimer) {
        
                clearInterval(christmasSnowTimer);
        
                christmasSnowTimer = null;
        
            }
        
            // 清除所有雪花
            const container =
                document.getElementById("christmasSnow");
        
            if (container) {
        
                container.innerHTML = "";
        
                container.style.display = "none";
        
            }
        
            // 關閉禮物視窗
            closeChristmasGift();
        
        }
        
        
        /* =================================================
           🎁 報餐成功後顯示禮物
        ================================================= */
        
        function showChristmasGift() {
        
            // 只有 CHRISTMAS 模式才能顯示
            if (CHRISTMAS_EFFECT_MODE !== "CHRISTMAS") {
                return;
            }
        
            const overlay =
                document.getElementById(
                    "christmasGiftOverlay"
                );
        
            const gift =
                document.getElementById(
                    "christmasGift"
                );
        
            const message =
                document.getElementById(
                    "christmasGiftMessage"
                );
        
            const button =
                document.getElementById(
                    "christmasConfirmBtn"
                );
        
            if (!overlay || !gift || !message || !button) {
                return;
            }
        
            // 重設禮物狀態
            gift.classList.remove("opened");
        
            message.innerHTML =
                "🎁 點擊禮物，拆開驚喜！";
        
            button.style.display = "none";
        
            // 顯示視窗
            overlay.classList.add("active");
        
        }
        
        
        /* =================================================
           🎁 點擊禮物開箱
        ================================================= */
        
        function openChristmasGift() {
        
            const gift =
                document.getElementById(
                    "christmasGift"
                );
        
            if (!gift) {
                return;
            }
        
            // 防止重複開箱
            if (gift.classList.contains("opened")) {
                return;
            }
        
            // 開啟禮物
            gift.classList.add("opened");
        
            // 顯示祝福
            document.getElementById(
                "christmasGiftMessage"
            ).innerHTML =
        
                "🎄 聖誕快樂！<br>" +
                "感謝您辛苦的付出！<br>" +
                "祝您平安、健康、幸福！ ❤️";
        
            // 顯示確認按鈕
            document.getElementById(
                "christmasConfirmBtn"
            ).style.display = "block";
        
        }
        
        
        /* =================================================
           關閉禮物視窗
        ================================================= */
        
        function closeChristmasGift() {
        
            const overlay =
                document.getElementById(
                    "christmasGiftOverlay"
                );
        
            if (overlay) {
        
                overlay.classList.remove("active");
        
            }
        
        }
        
        
        /* =================================================
           網頁載入後啟動
        ================================================= */
        
        document.addEventListener(
            "DOMContentLoaded",
            function() {
        
                initChristmasEffect();
        
            }
        );

