let currentPage = 1;
        let pageSize = 10; // 默认值改为10，与select的selected选项一致
        let totalPages = 1;
        let filteredRows = [];
        let allRows = [];
        
        // 存储当前筛选条件
        let activeFilters = {
            score: null,
            category: null
        };
        
        // 存储筛选选项计数
        let filterCounts = {
            score: {},
            category: {}
        };
        
        document.addEventListener('DOMContentLoaded', function() {
            // 初始化数据
            const tableBody = document.getElementById('tableBody');
            allRows = Array.from(tableBody.querySelectorAll('tr'));
            filteredRows = [...allRows];
            
            // 设置页面大小选择器的默认值
            document.getElementById('pageSizeSelect').value = pageSize;
            
            // 初始化分页
            updatePagination();
            
            // 计算筛选选项的数据量
            calculateFilterCounts();
            
            // 更新筛选选项的计数显示
            updateFilterCountsDisplay();
            
            // 初始化筛选选项点击事件
            const filterOptions = document.querySelectorAll('.filter-option');
            filterOptions.forEach(option => {
                option.addEventListener('click', function() {
                    const filterType = this.dataset.filter;
                    const filterValue = this.dataset.value;
                    
                    // 切换筛选状态
                    if (activeFilters[filterType] === filterValue) {
                        // 如果已选中，则取消筛选
                        activeFilters[filterType] = null;
                        this.classList.remove('active');
                    } else {
                        // 如果未选中，则设置筛选
                        activeFilters[filterType] = filterValue;
                        
                        // 移除同类型其他选项的active类
                        document.querySelectorAll(`.filter-option[data-filter="${filterType}"]`).forEach(o => {
                            o.classList.remove('active');
                        });
                        
                        this.classList.add('active');
                    }
                    
                    // 应用筛选
                    applyFilters();
                    
                    // 更新当前筛选条件显示
                    updateActiveFiltersDisplay();
                });
            });
            
            // 搜索功能
            document.getElementById('searchInput').addEventListener('input', function(e) {
                applyFilters();
            });
            
            // 分页控件事件
            document.getElementById('firstPage').addEventListener('click', function() {
                goToPage(1);
            });
            
            document.getElementById('prevPage').addEventListener('click', function() {
                goToPrevPage();
            });
            
            document.getElementById('nextPage').addEventListener('click', function() {
                goToNextPage();
            });
            
            document.getElementById('lastPage').addEventListener('click', function() {
                goToLastPage();
            });
            
            document.getElementById('jumpButton').addEventListener('click', function() {
                jumpToPage();
            });
            
            document.getElementById('pageInput').addEventListener('keyup', function(e) {
                if (e.key === 'Enter') {
                    jumpToPage();
                }
            });
            
            // 页面大小选择事件
            document.getElementById('pageSizeSelect').addEventListener('change', function() {
                pageSize = parseInt(this.value);
                currentPage = 1; // 重置到第一页
                document.getElementById('pageSizeValue').textContent = pageSize;
                updatePagination();
            });
        });
        
        // 计算每个筛选选项的数据量
        function calculateFilterCounts() {
            // 重置计数
            filterCounts = {
                score: {},
                category: {}
            };
            
            // 计算每个选项的数量
            allRows.forEach(row => {
                const score = row.getAttribute('data-score');
                const category = row.getAttribute('data-category');
                
                // 计数score
                if (filterCounts.score[score]) {
                    filterCounts.score[score]++;
                } else {
                    filterCounts.score[score] = 1;
                }
                
                // 计数category
                if (filterCounts.category[category]) {
                    filterCounts.category[category]++;
                } else {
                    filterCounts.category[category] = 1;
                }
            });
            
            // 更新总数据量显示
            document.getElementById('totalCount').textContent = allRows.length;
        }
        
        // 更新筛选选项的计数显示
        function updateFilterCountsDisplay() {
            // 更新评分筛选的计数
            document.querySelectorAll('.filter-option[data-filter="score"]').forEach(option => {
                const value = option.dataset.value;
                const countElement = option.querySelector('.count');
                if (filterCounts.score[value]) {
                    countElement.textContent = filterCounts.score[value];
                }
            });
            
            // 更新类别筛选的计数
            document.querySelectorAll('.filter-option[data-filter="category"]').forEach(option => {
                const value = option.dataset.value;
                const countElement = option.querySelector('.count');
                if (filterCounts.category[value]) {
                    countElement.textContent = filterCounts.category[value];
                }
            });
        }
        
        // 更新当前筛选条件显示
        function updateActiveFiltersDisplay() {
            const activeFiltersContainer = document.getElementById('activeFilters');
            activeFiltersContainer.innerHTML = '';
            
            // 检查是否有任何筛选条件
            const hasActiveFilters = Object.values(activeFilters).some(value => value !== null);
            
            if (!hasActiveFilters) {
                activeFiltersContainer.innerHTML = '<div class="active-filter">无筛选条件</div>';
                return;
            }
            
            // 添加活动的筛选条件
            for (const [filterType, filterValue] of Object.entries(activeFilters)) {
                if (filterValue) {
                    const filterElement = document.createElement('div');
                    filterElement.className = 'active-filter';
                    
                    // 根据筛选类型设置不同的文本
                    let filterText = '';
                    switch(filterType) {
                        case 'score':
                            filterText = `评分: ${filterValue}`;
                            break;
                        case 'category':
                            filterText = `类别: ${filterValue}`;
                            break;
                    }
                    
                    filterElement.innerHTML = `${filterText} <span class="remove" data-filter="${filterType}">×</span>`;
                    activeFiltersContainer.appendChild(filterElement);
                }
            }
            
            // 添加移除筛选条件的功能
            document.querySelectorAll('.active-filter .remove').forEach(removeBtn => {
                removeBtn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const filterType = this.dataset.filter;
                    
                    // 移除筛选条件
                    activeFilters[filterType] = null;
                    
                    // 移除对应的active类
                    document.querySelectorAll(`.filter-option[data-filter="${filterType}"]`).forEach(o => {
                        o.classList.remove('active');
                    });
                    
                    // 重新应用筛选
                    applyFilters();
                    updateActiveFiltersDisplay();
                });
            });
        }
        
        // 应用筛选条件
        function applyFilters() {
            const searchText = document.getElementById('searchInput').value.toLowerCase();
            
            filteredRows = allRows.filter(row => {
                let shouldShow = true;
                
                // 检查每一行是否满足所有筛选条件
                for (const [filterType, filterValue] of Object.entries(activeFilters)) {
                    if (filterValue) {
                        // 获取行的对应数据属性值
                        const rowValue = row.getAttribute(`data-${filterType}`);
                        if (rowValue !== filterValue) {
                            shouldShow = false;
                            break;
                        }
                    }
                }
                
                // 应用搜索筛选
                if (shouldShow && searchText) {
                    const rowText = row.textContent.toLowerCase();
                    shouldShow = rowText.includes(searchText);
                }
                
                return shouldShow;
            });
            
            // 更新筛选后的数据统计
            document.getElementById('filteredCount').textContent = filteredRows.length;
            
            // 重置到第一页
            currentPage = 1;
            
            // 更新分页信息
            updatePagination();
            
            // 更新当前筛选条件显示
            updateActiveFiltersDisplay();
        }
        
        // 分页功能
        function goToPage(page) {
            currentPage = page;
            updatePagination();
        }
        
        function goToPrevPage() {
            if (currentPage > 1) {
                currentPage--;
                updatePagination();
            }
        }
        
        function goToNextPage() {
            if (currentPage < totalPages) {
                currentPage++;
                updatePagination();
            }
        }
        
        function goToLastPage() {
            currentPage = totalPages;
            updatePagination();
        }
        
        function jumpToPage() {
            const pageInput = document.getElementById('pageInput');
            let page = parseInt(pageInput.value);
            
            if (isNaN(page) || page < 1) {
                page = 1;
            } else if (page > totalPages) {
                page = totalPages;
            }
            
            goToPage(page);
        }
        
        function updatePagination() {
            // 计算总页数
            totalPages = Math.ceil(filteredRows.length / pageSize);
            if (totalPages === 0) totalPages = 1;
            
            // 确保当前页在有效范围内
            if (currentPage > totalPages) {
                currentPage = totalPages;
            }
            if (currentPage < 1) {
                currentPage = 1;
            }
            
            // 更新页面信息
            document.getElementById('pageInfo').innerHTML = 
                `第 <strong>${currentPage}</strong> 页 / 共 <strong>${totalPages}</strong> 页，总共 <strong>${filteredRows.length}</strong> 条记录`;
            
            // 更新分页按钮状态
            document.getElementById('firstPage').disabled = currentPage === 1;
            document.getElementById('prevPage').disabled = currentPage === 1;
            document.getElementById('nextPage').disabled = currentPage === totalPages;
            document.getElementById('lastPage').disabled = currentPage === totalPages;
            
            // 更新页码显示
            updatePageNumbers();
            
            // 更新跳转输入框
            document.getElementById('pageInput').value = currentPage;
            
            // 显示当前页的数据
            displayCurrentPage();
        }
        
        function updatePageNumbers() {
            const pageNumbersContainer = document.getElementById('pageNumbers');
            pageNumbersContainer.innerHTML = '';
            
            // 显示最多7个页码
            let startPage = Math.max(1, currentPage - 3);
            let endPage = Math.min(totalPages, startPage + 6);
            
            if (endPage - startPage < 6) {
                startPage = Math.max(1, endPage - 6);
            }
            
            for (let i = startPage; i <= endPage; i++) {
                const pageNumber = document.createElement('span');
                pageNumber.className = 'page-number';
                if (i === currentPage) {
                    pageNumber.classList.add('active');
                }
                pageNumber.textContent = i;
                pageNumber.addEventListener('click', () => goToPage(i));
                pageNumbersContainer.appendChild(pageNumber);
            }
        }
        
        function displayCurrentPage() {
            // 首先隐藏所有行
            allRows.forEach(row => {
                row.style.display = 'none';
            });
            
            // 显示当前页的行（从筛选后的结果中显示）
            const startIndex = (currentPage - 1) * pageSize;
            const endIndex = Math.min(startIndex + pageSize, filteredRows.length);
            
            for (let i = startIndex; i < endIndex; i++) {
                if (filteredRows[i]) {
                    filteredRows[i].style.display = '';
                }
            }
        }