sap.ui.define([
    "project1/controller/BaseController",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], (BaseController, MessageToast, MessageBox) => {
    "use strict";

    return BaseController.extend("project1.controller.ProductsV4", {

        _createProductContext() {
            const oContext = this.byId("odatav4-table").getBinding("items").create();

            // without catching the promise it throws an error everytime i call resetChanges
            oContext.created().catch(() => {});

            return oContext;
        },

        async showProductDialog() {
            if(this.oProductDialog === undefined || this.oProductDialog === null) {
                this.oProductDialog = await this.loadFragment({
                    name: "project1.view.fragments.ProductDialog"
                });
            }

            const oModel = this.getModel("odatav4");
            const oContext = this._createProductContext();

            this.oProductDialog.setModel(oModel, "product");
            this.oProductDialog.setBindingContext(oContext, "product");

            this.oProductDialog.open();
        },

        onProductDialogBeforeClose() {
            const oBinding = this.byId("odatav4-table").getBinding("items");
            oBinding.resetChanges("productsGroup");
        },

        onCancelProduct() {
            this.oProductDialog.close();
        },

        async onSaveProduct() {
            try {
                this.getModel("odatav4").submitBatch("productsGroup");
                MessageToast.show(this.getText("productCreateSuccess"));
            } catch (oError) {
                MessageBox.error(this.getText("productsCreateError"));
                console.error(oError);
            }

            this.onCancelProduct();
        }

    });
});