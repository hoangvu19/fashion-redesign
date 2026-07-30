const express = require('express');

function createAddressRouter(
  addressController,
  authenticate
) {
  if (!addressController) {
    throw new TypeError(
      'createAddressRouter yêu cầu addressController.'
    );
  }

  if (
    typeof authenticate !==
    'function'
  ) {
    throw new TypeError(
      'createAddressRouter yêu cầu authenticate middleware.'
    );
  }

  const requiredControllerMethods = [
    'getAddresses',
    'getAddressById',
    'createAddress',
    'updateAddress',
    'setDefaultAddress',
    'deleteAddress'
  ];

  for (
    const methodName of
    requiredControllerMethods
  ) {
    if (
      typeof addressController[
        methodName
      ] !== 'function'
    ) {
      throw new TypeError(
        `addressController phải triển khai ${methodName}().`
      );
    }
  }

  const router =
    express.Router();

  router.get(
    '/',
    authenticate,
    addressController.getAddresses
  );

  router.get(
    '/:addressId',
    authenticate,
    addressController.getAddressById
  );

  router.post(
    '/',
    authenticate,
    addressController.createAddress
  );

  router.patch(
    '/:addressId/default',
    authenticate,
    addressController.setDefaultAddress
  );

  router.patch(
    '/:addressId',
    authenticate,
    addressController.updateAddress
  );

  router.delete(
    '/:addressId',
    authenticate,
    addressController.deleteAddress
  );

  return router;
}

module.exports =
  createAddressRouter;