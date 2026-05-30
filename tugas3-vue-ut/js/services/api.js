window.AppApi = {
    fetchData: function () {
        return fetch('./data/dataBahanAjar.json').then(function (response) {
            if (!response.ok) {
                throw new Error('Tidak dapat mengambil data.');
            }
            return response.json();
        });
    }
};
