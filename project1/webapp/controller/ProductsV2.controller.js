sap.ui.define([
    "project1/controller/BaseController",
    "project1/utils/FormValidator",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (BaseController, FormValidator, JSONModel, MessageToast, MessageBox, Filter, FilterOperator) => {
    "use strict";

    return BaseController.extend("project1.controller.ProductsV2", {

        onInit() {
            const oModel = new JSONModel();

            oModel.setData({
                filterValue: ""
            });

            this.getView().setModel(oModel, "view");
        },

        onPress(oEvent) {
            const oItem = oEvent.getSource();
            const oRouter = this.getOwnerComponent().getRouter();
            const oContext = oItem.getBindingContext("odatav2");

            oRouter.navTo("product", {
                productID: oContext.getProperty("ID")
            });
        },

        async showProductDialog(oEvent) {
            if(this.oProductDialog === undefined || this.oProductDialog === null) {
                this.oProductDialog = await this.loadFragment({
                    name: "project1.view.fragments.ProductDialog"
                });
            }

            const oModel = this.getModel("odatav2");
            const oButtonContext = oEvent.getSource().getBindingContext("odatav2");
            const oContext = oButtonContext || oModel.createEntry("/Products");
            
            this.oProductDialog.setTitle(this.getText(oButtonContext ? "editRecordTitle" : "addRecordTitle"));

            this.oProductDialog.setModel(oModel, "product");
            this.oProductDialog.setBindingContext(oContext, "product");

            this.oProductDialog.open();
        },

        async onProductDialogBeforeClose() {
            const oModel = this.getModel("odatav2");
            const oContext = this.oProductDialog.getBindingContext("product");

            if(oContext) {
                await oModel.resetChanges([oContext.getPath()]);
            }
        },

        onProductDialogAfterClose() {
            // method not needed in this Controller (v4 specific)
        },

        onCancelProduct() {
            this.oProductDialog.close();
        },

        onSaveProduct() {
            const oModel = this.getModel("odatav2");
            const oContext = this.oProductDialog.getBindingContext("product");

            const oFormData = oContext.getObject();

            if(!FormValidator.validateFormData(oFormData, this)) return;

            oModel.submitChanges({
                success: () => {
                    MessageToast.show(this.getText("productCreateSuccess"));
                },
                error: (oError) => {
                    MessageBox.error(this.getText("productCreateError"));
                    console.log(oError);
                }
            });

            this.onCancelProduct();
        },



        onDeleteProduct() {
            const oModel = this.getView().getModel("odatav2");
            const oTable = this.byId("odatav2-table");

            const aContexts = oTable.getSelectedContexts();

            if(aContexts.length === 0) {
                MessageBox.error(this.getText("productsDeleteNoSelection"));
                return;
            }
            
            aContexts.forEach((oContext) => oContext.delete());

            oModel.submitChanges({ 
                success: () => {
                    MessageToast.show(this.getText("productsDeleteSuccess"));
                    oTable.removeSelections(true);
                },
                error: (oError) => {
                    MessageBox.error(this.getText("productsDeleteError"));
                    console.error(oError);
                }
            });
        },

        onFilterInput() {
            const oViewModel = this.getModel("view");

            const sUserFilter = oViewModel.getProperty("/filterValue");
            
            const oFilter = new Filter("Name", FilterOperator.Contains, sUserFilter);

            this.byId("odatav2-table").getBinding("items").filter(oFilter);
        }
    });
});