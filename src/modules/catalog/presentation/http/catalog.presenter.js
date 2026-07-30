function presentCatalogPage(data) {
  return {
    success: true,
    data
  };
}

function presentProductDetail(data) {
  return {
    success: true,
    data
  };
}

module.exports = {
  presentCatalogPage,
  presentProductDetail
};