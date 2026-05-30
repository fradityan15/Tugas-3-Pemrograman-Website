window.templatesLoaded.then(function () {
    new Vue({
        el: '#app',
        data: {
            activeTab: 'stok',
            stok: [],
            tracking: [],
            upbjjList: [],
            kategoriList: [],
            pengirimanList: [],
            paketList: [],
            showModal: false,
            modalMessage: '',
            deleteTarget: null
        },
        mounted: function () {
            this.loadData();
        },
        methods: {
            loadData: function () {
                AppApi.fetchData().then(function (data) {
                    this.upbjjList = data.upbjjList;
                    this.kategoriList = data.kategoriList;
                    this.pengirimanList = data.pengirimanList;
                    this.paketList = data.paket;
                    this.stok = data.stok.map(function (item) {
                        return Object.assign({}, item);
                    });
                    this.tracking = data.tracking.map(function (entry) {
                        var doNo = Object.keys(entry)[0];
                        return Object.assign({ doNo: doNo }, entry[doNo]);
                    });
                }.bind(this)).catch(function (error) {
                    console.error('Gagal memuat data:', error);
                });
            },
            addStock: function (item) {
                this.stok.unshift(item);
            },
            updateStock: function (item) {
                var index = this.stok.findIndex(function (stockItem) {
                    return stockItem.kode === item.kode;
                });
                if (index !== -1) {
                    Vue.set(this.stok, index, Object.assign({}, item));
                }
            },
            requestDeleteStock: function (item) {
                this.deleteTarget = item;
                this.modalMessage = 'Apakah Anda yakin ingin menghapus data bahan ajar ini?';
                this.showModal = true;
            },
            confirmDelete: function () {
                if (this.deleteTarget) {
                    this.stok = this.stok.filter(function (item) {
                        return item.kode !== this.deleteTarget.kode;
                    }.bind(this));
                    this.deleteTarget = null;
                }
                this.showModal = false;
            },
            closeModal: function () {
                this.showModal = false;
                this.deleteTarget = null;
            },
            createOrder: function (order) {
                var paketDetail = this.paketList.find(function (paket) {
                    return paket.kode === order.paket;
                });
                var total = paketDetail ? paketDetail.harga : 0;
                var newOrder = {
                    doNo: this.getNextDONumber(),
                    nim: order.nim,
                    nama: order.nama,
                    status: 'Dalam Perjalanan',
                    ekspedisi: order.ekspedisi,
                    tanggalKirim: order.tanggalKirim,
                    paket: order.paket,
                    total: total,
                    perjalanan: []
                };
                this.tracking.unshift(newOrder);
                this.activeTab = 'tracking';
            },
            getNextDONumber: function () {
                var year = 2026;
                var numbers = this.tracking.map(function (order) {
                    var parsed = Number(order.doNo.replace(/DO\d+-0*/g, ''));
                    return isNaN(parsed) ? 0 : parsed;
                });
                var next = numbers.length ? Math.max.apply(null, numbers) + 1 : 1;
                return 'DO' + year + '-' + String(next).padStart(3, '0');
            },
            updateTrackingStatus: function (payload) {
                var item = this.tracking.find(function (order) {
                    return order.doNo === payload.doNo;
                });
                if (item) {
                    item.perjalanan.push(payload.perjalanan);
                    if (payload.status) {
                        item.status = payload.status;
                    }
                }
            }
        }
    });
});
