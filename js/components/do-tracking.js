Vue.component('do-tracking', {
    props: ['trackingList', 'paketList'],
    template: '#do-tracking-template',
    data: function () {
        return {
            searchQuery: '',
            selectedDo: null,
            newKeterangan: ''
        };
    },
    computed: {
        filteredList: function () {
            var query = this.searchQuery.trim().toLowerCase();
            if (!query) {
                return this.trackingList;
            }
            return this.trackingList.filter(function (item) {
                return item.doNo.toLowerCase().includes(query) || item.nim.toLowerCase().includes(query);
            });
        },
        paketDetail: function () {
            return this.paketList.find(function (paket) {
                return paket.kode === (this.selectedDo ? this.selectedDo.paket : '');
            }.bind(this)) || null;
        }
    },
    methods: {
        onSearchKey: function (event) {
            if (event.key === 'Enter') {
                this.searchQuery = this.searchQuery.trim();
            }
            if (event.key === 'Escape') {
                this.searchQuery = '';
            }
        },
        pickDo: function (item) {
            this.selectedDo = item;
        },
        formatDate: function (value) {
            if (!value) {
                return '-';
            }
            var date = new Date(value);
            return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
        },
        formatTime: function (value) {
            if (!value) {
                return '-';
            }
            var date = new Date(value);
            return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        },
        formatRupiah: function (value) {
            if (value === null || value === undefined || value === '') {
                return '-';
            }
            return 'Rp ' + String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        },
        addProgress: function () {
            if (!this.selectedDo) {
                alert('Pilih nomor DO terlebih dahulu.');
                return;
            }
            if (!this.newKeterangan.trim()) {
                alert('Keterangan perjalanan tidak boleh kosong.');
                return;
            }
            var now = new Date();
            var perjalanan = {
                waktu: now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0') + ' ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ':' + String(now.getSeconds()).padStart(2, '0'),
                keterangan: this.newKeterangan.trim()
            };
            this.$emit('update-tracking-status', { doNo: this.selectedDo.doNo, perjalanan: perjalanan });
            this.newKeterangan = '';
        }
    }
});
