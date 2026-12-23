(function () {
    'use strict';

    var isSubmitting = false;

    function getEl(id) {
        return document.getElementById(id);
    }

    function setFieldValidation(input, errorEl, message) {
        if (input) {
            input.classList.toggle('is-invalid', message !== '');
        }
        if (errorEl) {
            errorEl.textContent = message;
        }
        return message === '';
    }

    function findExactProvince(inputText) {
        var normalized = (inputText || '').trim().toLowerCase();
        if (normalized === '') {
            return '';
        }
        var listbox = getEl('provinsiListbox');
        if (!listbox) {
            return '';
        }
        var options = listbox.querySelectorAll('.auth-combobox-option');
        for (var i = 0; i < options.length; i++) {
            var val = options[i].getAttribute('data-value') || '';
            if (val.toLowerCase() === normalized) {
                return val;
            }
        }
        return '';
    }

    function validateProvinsi() {
        var provInput = getEl('provinsi');
        var provSearch = getEl('provinsiSearch');
        if (!provInput || !provSearch) {
            return true;
        }

        var value = provInput.value || '';
        var searchText = (provSearch.value || '').trim();

        if (value.length === 0 && searchText.length > 0) {
            var exactMatch = findExactProvince(searchText);
            if (exactMatch !== '') {
                value = exactMatch;
                provInput.value = exactMatch;
                provSearch.value = exactMatch;
            }
        }

        var message = '';
        if (value.length === 0) {
            message = searchText.length === 0
                ? 'Harap pilih provinsi asal sekolah Anda!'
                : 'Pilih provinsi yang tersedia pada daftar.';
        }

        return setFieldValidation(provSearch, getEl('provinsi-error'), message);
    }

    function validateNisn() {
        var input = getEl('nisn');
        var value = input ? input.value : '';
        var message = '';
        if (value.length === 0) {
            message = 'Harap masukkan NISN Anda!';
        } else if (value.length !== 10) {
            message = 'NISN harus terdiri dari 10 digit.';
        }
        return setFieldValidation(input, getEl('nisn-error'), message);
    }

    function validateNpsn() {
        var input = getEl('npsn');
        var value = input ? input.value : '';
        var message = '';
        if (value.length === 0) {
            message = 'Harap masukkan NPSN Anda!';
        } else if (!/^[a-zA-Z0-9]+$/.test(value)) {
            message = 'NPSN hanya boleh berisi huruf dan angka.';
        }
        return setFieldValidation(input, getEl('npsn-error'), message);
    }

    function validateTanggalLahir() {
        var input = getEl('tanggalLahir');
        var value = input ? input.value : '';
        var message = '';
        if (value.length === 0) {
            message = 'Harap masukkan tanggal lahir Anda!';
        } else if (!/^(\d{8}|\d{2}-\d{2}-\d{4})$/.test(value)) {
            message = 'Tanggal lahir harus berformat ddmmyyyy.';
        } else {
            var digits = value.replace(/-/g, '');
            var day = parseInt(digits.substring(0, 2), 10);
            var month = parseInt(digits.substring(2, 4), 10);
            var year = parseInt(digits.substring(4, 8), 10);
            var date = new Date(year, month - 1, day);
            if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
                message = 'Tanggal lahir tidak valid.';
            }
        }
        return setFieldValidation(input, getEl('tanggalLahir-error'), message);
    }

    function showLoading() {
        isSubmitting = true;
        var overlay = getEl('loadingOverlay');
        if (overlay) {
            overlay.style.display = 'flex';
        }
        var submitBtn = getEl('kt_sign_in_submit');
        if (submitBtn) {
            submitBtn.disabled = true;
        }
    }

    function hideLoading() {
        isSubmitting = false;
        var overlay = getEl('loadingOverlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
        var submitBtn = getEl('kt_sign_in_submit');
        if (submitBtn) {
            submitBtn.disabled = false;
        }
    }

    // Callback Google reCAPTCHA (dipanggil secara global melalui atribut data-callback="onSubmit")
    function onSubmit(token) {
        if (isSubmitting) {
            return;
        }
        var provinsiValid = validateProvinsi();
        var npsnValid = validateNpsn();
        var nisnValid = validateNisn();
        var tanggalLahirValid = validateTanggalLahir();
        if (!provinsiValid || !npsnValid || !nisnValid || !tanggalLahirValid) {
            if (typeof grecaptcha !== 'undefined') {
                grecaptcha.reset();
            }
            return;
        }
        showLoading();
        var tokenInput = getEl('recaptchaToken');
        if (tokenInput) {
            tokenInput.value = token || '';
        }
        // Replika: tidak ada backend. Identitas dari form dipakai di halaman hasil.
        try {
            sessionStorage.setItem('tka_identity', JSON.stringify({
                provinsi: (getEl('provinsi') || {}).value || '',
                npsn: (getEl('npsn') || {}).value || '',
                nisn: (getEl('nisn') || {}).value || '',
                tanggal: (getEl('tanggalLahir') || {}).value || ''
            }));
        } catch (e) {}
        setTimeout(function () {
            window.location.href = 'hasil.html';
        }, 1800);
    }

    window.onSubmit = onSubmit;

    function initErrorModal() {
        var modal = getEl('LoginFailed');
        if (!modal) {
            return;
        }

        var backdrop = null;

        function closeModal() {
            modal.classList.remove('show');
            modal.style.display = 'none';
            modal.setAttribute('aria-hidden', 'true');
            modal.removeAttribute('aria-modal');
            document.body.classList.remove('modal-open');
            if (backdrop && backdrop.parentNode) {
                backdrop.parentNode.removeChild(backdrop);
            }
            backdrop = null;
        }

        function openModal() {
            if (!backdrop) {
                backdrop = document.createElement('div');
                backdrop.className = 'modal-backdrop fade show';
                document.body.appendChild(backdrop);
            }
            document.body.classList.add('modal-open');
            modal.style.display = 'block';
            modal.classList.add('show');
            modal.removeAttribute('aria-hidden');
            modal.setAttribute('aria-modal', 'true');
            modal.setAttribute('role', 'dialog');

            var closeBtn = getEl('ViewModalClose');
            if (closeBtn) {
                closeBtn.focus();
            }
        }

        var dismissButtons = modal.querySelectorAll('[data-dismiss="modal"]');
        for (var i = 0; i < dismissButtons.length; i++) {
            dismissButtons[i].addEventListener('click', closeModal);
        }

        modal.addEventListener('click', function (event) {
            if (event.target === modal) {
                closeModal();
            }
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && modal.classList.contains('show')) {
                closeModal();
            }
        });

        if (modal.getAttribute('data-show-error') === 'true') {
            openModal();
        }
    }

    function initProvinceCombobox() {
        var combobox = getEl('provinsiCombobox');
        var provInput = getEl('provinsi');
        var provSearch = getEl('provinsiSearch');
        var provToggle = getEl('provinsiToggle');
        var provListbox = getEl('provinsiListbox');
        var provEmpty = getEl('provinsiEmpty');

        if (!combobox || !provInput || !provSearch || !provListbox) {
            return;
        }

        var provOptions = Array.prototype.slice.call(provListbox.querySelectorAll('.auth-combobox-option'));
        var activeOptionIndex = -1;

        function isDropdownOpen() {
            return combobox.classList.contains('is-open');
        }

        function getVisibleOptions() {
            var visible = [];
            for (var i = 0; i < provOptions.length; i++) {
                if (!provOptions[i].classList.contains('is-hidden')) {
                    visible.push(provOptions[i]);
                }
            }
            return visible;
        }

        function updateActiveOption(newIndex) {
            var visible = getVisibleOptions();
            for (var i = 0; i < provOptions.length; i++) {
                provOptions[i].classList.remove('is-active');
            }
            if (visible.length === 0 || newIndex < 0) {
                activeOptionIndex = -1;
                return;
            }
            if (newIndex >= visible.length) {
                newIndex = 0;
            }
            activeOptionIndex = newIndex;
            var target = visible[activeOptionIndex];
            target.classList.add('is-active');

            var itemTop = target.offsetTop;
            var itemBottom = itemTop + target.offsetHeight;
            if (itemTop < provListbox.scrollTop) {
                provListbox.scrollTop = itemTop;
            } else if (itemBottom > provListbox.scrollTop + provListbox.clientHeight) {
                provListbox.scrollTop = itemBottom - provListbox.clientHeight;
            }
        }

        // Filter daftar provinsi dengan pola %input% (case-insensitive substring)
        function filterProvinceOptions(query) {
            var keyword = (query || '').trim().toLowerCase();
            var visibleCount = 0;
            var selectedVal = provInput.value || '';

            for (var i = 0; i < provOptions.length; i++) {
                var opt = provOptions[i];
                var val = opt.getAttribute('data-value') || '';
                var isMatch = keyword === '' || val.toLowerCase().indexOf(keyword) !== -1;
                opt.classList.toggle('is-hidden', !isMatch);
                var isSelected = selectedVal !== '' && val === selectedVal;
                opt.classList.toggle('is-selected', isSelected);
                opt.setAttribute('aria-selected', isSelected ? 'true' : 'false');
                if (isMatch) {
                    visibleCount++;
                }
            }

            if (provEmpty) {
                provEmpty.classList.toggle('is-hidden', visibleCount > 0);
            }
            updateActiveOption(-1);
        }

        function openProvinceDropdown(showAllIfSelected) {
            var selectedVal = provInput.value || '';
            var currentText = provSearch.value || '';
            var filterQuery = (showAllIfSelected && selectedVal !== '' && currentText === selectedVal)
                ? ''
                : currentText;

            filterProvinceOptions(filterQuery);
            combobox.classList.add('is-open');
            provSearch.setAttribute('aria-expanded', 'true');

            if (selectedVal !== '') {
                var visible = getVisibleOptions();
                for (var i = 0; i < visible.length; i++) {
                    if ((visible[i].getAttribute('data-value') || '') === selectedVal) {
                        updateActiveOption(i);
                        break;
                    }
                }
            }
        }

        function closeProvinceDropdown() {
            combobox.classList.remove('is-open');
            provSearch.setAttribute('aria-expanded', 'false');
            for (var i = 0; i < provOptions.length; i++) {
                provOptions[i].classList.remove('is-active');
            }
            activeOptionIndex = -1;
        }

        function selectProvince(value) {
            provInput.value = value;
            provSearch.value = value;
            for (var i = 0; i < provOptions.length; i++) {
                var opt = provOptions[i];
                var isSel = (opt.getAttribute('data-value') || '') === value;
                opt.classList.toggle('is-selected', isSel);
                opt.setAttribute('aria-selected', isSel ? 'true' : 'false');
            }
            closeProvinceDropdown();
            validateProvinsi();
        }

        function handleOpenIfClosed() {
            if (!isDropdownOpen()) {
                openProvinceDropdown(true);
            }
        }

        provSearch.addEventListener('focus', handleOpenIfClosed);
        provSearch.addEventListener('click', handleOpenIfClosed);

        provSearch.addEventListener('input', function () {
            var currentText = this.value || '';
            var selectedVal = provInput.value || '';
            if (selectedVal !== '' && currentText.trim().toLowerCase() !== selectedVal.toLowerCase()) {
                provInput.value = '';
            }
            filterProvinceOptions(currentText);
            if (!isDropdownOpen()) {
                combobox.classList.add('is-open');
                provSearch.setAttribute('aria-expanded', 'true');
            }
            if (provSearch.classList.contains('is-invalid') && findExactProvince(currentText) !== '') {
                validateProvinsi();
            }
        });

        provSearch.addEventListener('keydown', function (e) {
            var visible = getVisibleOptions();
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (!isDropdownOpen()) {
                    openProvinceDropdown(true);
                    visible = getVisibleOptions();
                }
                if (visible.length > 0) {
                    updateActiveOption(activeOptionIndex + 1);
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (!isDropdownOpen()) {
                    openProvinceDropdown(true);
                    visible = getVisibleOptions();
                }
                if (visible.length > 0) {
                    updateActiveOption(activeOptionIndex <= 0 ? visible.length - 1 : activeOptionIndex - 1);
                }
            } else if (e.key === 'Enter') {
                if (isDropdownOpen()) {
                    e.preventDefault();
                    e.stopPropagation();
                    if (activeOptionIndex >= 0 && activeOptionIndex < visible.length) {
                        selectProvince(visible[activeOptionIndex].getAttribute('data-value') || '');
                    } else if (visible.length === 1) {
                        selectProvince(visible[0].getAttribute('data-value') || '');
                    } else {
                        var exact = findExactProvince(provSearch.value);
                        if (exact !== '') {
                            selectProvince(exact);
                        } else {
                            validateProvinsi();
                        }
                    }
                }
            } else if (e.key === 'Escape') {
                if (isDropdownOpen()) {
                    e.preventDefault();
                    closeProvinceDropdown();
                }
            } else if (e.key === 'Tab') {
                closeProvinceDropdown();
                if ((provInput.value || '') === '' && (provSearch.value || '').trim() !== '') {
                    validateProvinsi();
                }
            }
        });

        for (var i = 0; i < provOptions.length; i++) {
            (function (optionEl) {
                optionEl.addEventListener('mousedown', function (e) {
                    e.preventDefault();
                });
                optionEl.addEventListener('click', function () {
                    selectProvince(optionEl.getAttribute('data-value') || '');
                });
            })(provOptions[i]);
        }

        if (provToggle) {
            provToggle.addEventListener('mousedown', function (e) {
                e.preventDefault();
            });
            provToggle.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                if (isDropdownOpen()) {
                    closeProvinceDropdown();
                } else {
                    provSearch.focus();
                    openProvinceDropdown(true);
                }
            });
        }

        document.addEventListener('mousedown', function (e) {
            if (!combobox.contains(e.target) && isDropdownOpen()) {
                closeProvinceDropdown();
                if ((provInput.value || '') === '' && (provSearch.value || '').trim() !== '') {
                    validateProvinsi();
                }
            }
        });
    }

    function initAuthPage() {
        initProvinceCombobox();

        var nisnInput = getEl('nisn');
        if (nisnInput) {
            nisnInput.addEventListener('input', function () {
                this.value = this.value.replace(/\D/g, '');
                validateNisn();
            });
        }

        var npsnInput = getEl('npsn');
        if (npsnInput) {
            npsnInput.addEventListener('input', function () {
                this.value = this.value.replace(/[^a-zA-Z0-9]/g, '');
                validateNpsn();
            });
        }

        var tanggalLahirInput = getEl('tanggalLahir');
        if (tanggalLahirInput) {
            tanggalLahirInput.addEventListener('input', validateTanggalLahir);
        }

        var searchParams = new URLSearchParams(window.location.search);
        var returnUrl = searchParams.get('ReturnUrl') || '';
        if (returnUrl === '/' || returnUrl === '%2F') {
            returnUrl = '';
            searchParams.delete('ReturnUrl');
            var newQuery = searchParams.toString();
            var newUrl = window.location.pathname + (newQuery ? '?' + newQuery : '') + window.location.hash;
            window.history.replaceState({}, document.title, newUrl);
        }
        var returnUrlInput = getEl('returnUrl');
        if (returnUrlInput) {
            returnUrlInput.value = returnUrl;
        }

        var submitBtn = getEl('kt_sign_in_submit');
        var loginForm = getEl('login-form');
        if (loginForm && submitBtn) {
            loginForm.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT') {
                    e.preventDefault();
                    submitBtn.click();
                }
            });
        }

        if (submitBtn && submitBtn.getAttribute('data-recaptcha-enabled') !== 'true') {
            submitBtn.addEventListener('click', function () {
                onSubmit('');
            });
        }

        initErrorModal();
    }

    window.addEventListener('pageshow', function () {
        hideLoading();
        var provInput = getEl('provinsi');
        var provSearch = getEl('provinsiSearch');
        if (provInput && provSearch) {
            var selectedProv = provInput.value || '';
            var searchProv = (provSearch.value || '').trim();
            if (selectedProv === '' && searchProv !== '') {
                var exact = findExactProvince(searchProv);
                if (exact !== '') {
                    provInput.value = exact;
                }
            }
        }
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAuthPage);
    } else {
        initAuthPage();
    }
})();
