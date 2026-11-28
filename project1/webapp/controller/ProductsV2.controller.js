sap.ui.define([
    "project1/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (BaseController, JSONModel, MessageToast, MessageBox, Filter, FilterOperator) => {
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

        onCancelProduct() {
            this.oProductDialog.close();
        },

        onSaveProduct() {
            const oModel = this.getModel("odatav2");
            const oContext = this.oProductDialog.getBindingContext("product");

            const oFormData = oContext.getObject();

            if(!this._validateFormData(oFormData)) return;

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

        _validateFormData(oFormData) {
            const iMin = 3;
            const iMax = 50;

            // validate empty fields
            const oIdObj = {
                Name: "o2Name",
                Description: "o2Description",
                ReleaseDate: "o2ReleaseDate",
                DiscontinuedDate: "o2DiscontinuedDate",
                Rating: "o2ProductRating",
                Price: "o2ProductPrice"
            };

            const aKeys = Object.keys(oIdObj);

            let bIsValid = true;
            for(let i = 0; i < aKeys.length; i++) {
                const sProductKey = aKeys[i];
                const oInput = this.byId(oIdObj[sProductKey]);

                if(!(sProductKey in oFormData) || oFormData[sProductKey] === "") {
                    oInput.setValueState("Error");
                    oInput.setValueStateText(this.getText("productEmptyProductsError"));

                    bIsValid = false;
                } else {
                    oInput.setValueState("None");
                }
            }

            if(!bIsValid) {
                MessageBox.error(this.getText("emptyFields"));
                return false;
            }

            const sName = (oFormData.Name || "").trim();
            if (sName.length < iMin || sName.length > iMax) {
                MessageBox.error(this.getText("validateLength", [this.getText("productFieldName"), iMin, iMax]));
                return false;
            }

            const sDescription = (oFormData.Description || "").trim();
            if (sDescription.length < iMin || sDescription.length > iMax) {
                MessageBox.error(this.getText("validateLength", [this.getText("productFieldDescription"), iMin, iMax]));
                return false;
            }

            const oReleaseDP = this.byId("o2ReleaseDate");
            const dRelease = new Date(oFormData.ReleaseDate);
            if (!oReleaseDP.isValidValue() || !dRelease) {
                MessageBox.error(this.getText("validateDate", [this.getText("productReleaseDate"), iMin, iMax]));
                return false;
            }

            const oDiscontinuedDP = this.byId("o2DiscontinuedDate");
            const dDiscontinued = new Date(oFormData.DiscontinuedDate);
            if (!oDiscontinuedDP.isValidValue() || !dDiscontinued) {
                MessageBox.error(this.getText("validateDate", [this.getText("productDiscontinuedDate"), iMin, iMax]));
                return false;
            }

            if (dDiscontinued < dRelease) {
                MessageBox.error(this.getText("productDateOrderError"));
                return false;
            }

            const iRating = oFormData.Rating;
            if (iRating === null || isNaN(iRating) || iRating <= 0 || iRating > 10) {
                MessageBox.error(this.getText("productRatingError"));
                return false;
            }

            const fPrice = oFormData.Price;
            if (fPrice === null || isNaN(fPrice) || fPrice < 0) {
                MessageBox.error(this.getText("productPriceError"));
                return false;
            }

            return true;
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