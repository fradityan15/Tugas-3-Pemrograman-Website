Vue.component('ba-stock-table', {
    props: ['stok', 'upbjjList', 'kategoriList'],
    template: '#stock-table-template',
    data: function () {
        return {
            filters: {
                upbjj: '',
                kategori: '',
                menipis: false,
                kosong: false
            },
            sortField: 'judul',
            sortOrder: 'asc',
            formStok: {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: '',
                qty: '',
                safety: '',
                catatanHTML: ''
            },
            errors: {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: '',
                qty: '',
                safety: '',
                catatanHTML: ''
            },
            editMode: false,
            editKode: ''
        };
    },
    computed: {
        availableKategori: function () {
            return this.filters.upbjj ? this.kategoriList : [];
        },
        filteredStok: function () {
            var list = this.stok.slice();
            if (this.filters.upbjj) {
                list = list.filter(function (item) {
                    return item.upbjj === this.filters.upbjj;
                }.bind(this));
            }
            if (this.filters.kategori) {
                list = list.filter(function (item) {
                    return item.kategori === this.filters.kategori;
                });
            }
            if (this.filters.menipis) {
                list = list.filter(function (item) {
                    return item.qty > 0 && item.qty < item.safety;
                });
            }
            if (this.filters.kosong) {
                list = list.filter(function (item) {
                    return item.qty === 0;
                });
            }
            return list;
        },
        sortedStok: function () {
            return this.filteredStok.slice().sort(function (a, b) {
                var av = a[this.sortField];
                var bv = b[this.sortField];
                if (this.sortField === 'judul') {
                    av = String(av).toLowerCase();
                    bv = String(bv).toLowerCase();
                }
                if (av < bv) {
                    return this.sortOrder === 'asc' ? -1 : 1;
                }
                if (av > bv) {
                    return this.sortOrder === 'asc' ? 1 : -1;
                }
                return 0;
            }.bind(this));
        }
    },
    watch: {
        'filters.upbjj': function (newVal) {
            if (!newVal) {
                this.filters.kategori = '';
            }
        }
    },
    methods: {
        formatRupiah: function (value) {
            if (value === null || value === undefined || value === '') {
                return '-';
            }
            return 'Rp ' + String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        },
        formatQty: function (value) {
            return value + ' buah';
        },
        statusType: function (item) {
            if (item.qty === 0) {
                return 'Kosong';
            }
            if (item.qty < item.safety) {
                return 'Menipis';
            }
            return 'Aman';
        },
        sortBy: function (field) {
            if (this.sortField === field) {
                this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
            } else {
                this.sortField = field;
                this.sortOrder = 'asc';
            }
        },
        resetFilters: function () {
            this.filters = {
                upbjj: '',
                kategori: '',
                menipis: false,
                kosong: false
            };
            this.sortField = 'judul';
            this.sortOrder = 'asc';
        },
        prepareEdit: function (item) {
            this.editMode = true;
            this.editKode = item.kode;
            this.formStok = {
                kode: item.kode,
                judul: item.judul,
                kategori: item.kategori,
                upbjj: item.upbjj,
                lokasiRak: item.lokasiRak,
                harga: item.harga,
                qty: item.qty,
                safety: item.safety,
                catatanHTML: item.catatanHTML || ''
            };
            this.clearErrors();
        },
        validateForm: function () {
            var ok = true;
            this.clearErrors();
            if (!this.formStok.kode) {
                this.errors.kode = 'Kode Mata Kuliah wajib diisi.'; ok = false;
            }
            if (!this.formStok.judul) {
                this.errors.judul = 'Nama Mata Kuliah wajib diisi.'; ok = false;
            }
            if (!this.formStok.kategori) {
                this.errors.kategori = 'Kategori wajib dipilih.'; ok = false;
            }
            if (!this.formStok.upbjj) {
                this.errors.upbjj = 'UT Daerah wajib dipilih.'; ok = false;
            }
            if (!this.formStok.lokasiRak) {
                this.errors.lokasiRak = 'Lokasi Rak wajib diisi.'; ok = false;
            }
            // Harga, qty, safety must be numbers and non-negative
            if (this.formStok.harga === '' || this.formStok.harga === null || this.formStok.harga === undefined) {
                this.errors.harga = 'Harga wajib diisi.'; ok = false;
            } else if (isNaN(Number(this.formStok.harga))) {
                this.errors.harga = 'Harga harus berupa angka.'; ok = false;
            }
            if (this.formStok.qty === '' || this.formStok.qty === null || this.formStok.qty === undefined) {
                this.errors.qty = 'Jumlah Stok wajib diisi.'; ok = false;
            } else if (isNaN(Number(this.formStok.qty))) {
                this.errors.qty = 'Jumlah Stok harus berupa angka.'; ok = false;
            }
            if (this.formStok.safety === '' || this.formStok.safety === null || this.formStok.safety === undefined) {
                this.errors.safety = 'Safety Stock wajib diisi.'; ok = false;
            } else if (isNaN(Number(this.formStok.safety))) {
                this.errors.safety = 'Safety Stock harus berupa angka.'; ok = false;
            }
            return ok;
        },
        clearErrors: function () {
            for (var k in this.errors) {
                if (this.errors.hasOwnProperty(k)) this.errors[k] = '';
            }
        },
        handleSubmit: function () {
            // fallback to Save when form submitted
            if (this.editMode) {
                this.updateStok();
            } else {
                this.saveStok();
            }
        },
        saveStok: function () {
            if (!this.validateForm()) return;
            var payload = Object.assign({}, this.formStok, {
                harga: Number(this.formStok.harga),
                qty: Number(this.formStok.qty),
                safety: Number(this.formStok.safety)
            });
            this.$emit('add-stock', payload);
            this.resetForm();
        },
        updateStok: function () {
            if (!this.validateForm()) return;
            var payload = Object.assign({}, this.formStok, {
                harga: Number(this.formStok.harga),
                qty: Number(this.formStok.qty),
                safety: Number(this.formStok.safety)
            });
            this.$emit('update-stock', payload);
            this.resetForm();
        },
        cancelEdit: function () {
            this.resetForm();
        },
        resetForm: function () {
            this.editMode = false;
            this.editKode = '';
            this.formStok = {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: '',
                qty: '',
                safety: '',
                catatanHTML: ''
            };
            this.clearErrors();
        },
        requestDelete: function (item) {
            this.$emit('request-delete-stock', item);
        },
        badgeArrow: function (field) {
            if (this.sortField !== field) {
                return '';
            }
            return this.sortOrder === 'asc' ? '↑' : '↓';
        }
    }
});
