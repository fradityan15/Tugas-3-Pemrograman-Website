Vue.component('order-form', {
    props: ['paketList', 'pengirimanList', 'trackingList'],
    template: '#order-form-template',
    data: function () {
        return {
            order: {
                nim: '',
                nama: '',
                ekspedisi: 'REG',
                paket: '',
                tanggalKirim: '',
                total: 0
            }
        };
    },
    watch: {
        'order.paket': function () {
            this.updateTotal();
        }
    },
    computed: {
        paketDetail: function () {
            return this.paketList.find(function (paket) {
                return paket.kode === this.order.paket;
            }.bind(this)) || null;
        },
        nextDoNumber: function () {
            var year = 2026;
            var numbers = this.trackingList.map(function (order) {
                var parsed = Number(order.doNo.replace(/DO\d+-0*/g, ''));
                return isNaN(parsed) ? 0 : parsed;
            });
            var next = numbers.length ? Math.max.apply(null, numbers) + 1 : 1;
            return 'DO' + year + '-' + String(next).padStart(3, '0');
        }
    },
    methods: {
        updateTotal: function () {
            if (this.paketDetail) {
                this.order.total = this.paketDetail.harga;
            } else {
                this.order.total = 0;
            }
        },
        formatRupiah: function (value) {
            if (value === null || value === undefined || value === '') {
                return '-';
            }
            return 'Rp ' + String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        },
        formatDate: function (value) {
            if (!value) {
                return '-';
            }
            var date = new Date(value);
            return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
        },
        submitOrder: function () {
            if (!this.order.nim || !this.order.nama || !this.order.paket || !this.order.tanggalKirim) {
                alert('Lengkapi semua data order terlebih dahulu.');
                return;
            }
            this.$emit('create-order', Object.assign({}, this.order));
            this.order = {
                nim: '',
                nama: '',
                ekspedisi: 'REG',
                paket: '',
                tanggalKirim: '',
                total: 0
            };
        }
    }
});
