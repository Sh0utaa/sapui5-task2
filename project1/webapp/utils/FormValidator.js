sap.ui.define([
    "sap/m/MessageBox"
], (MessageBox) => {
    "use strict";

    return {
        validateFormData(oFormData, oController, sOdataVersion) {
            const iMin = 3;
            const iMax = 50;

            // validate empty fields
            const sSuffix = sOdataVersion;

            const oIdObj = {
                Name: `name-${sSuffix}`,
                Description: `description-${sSuffix}`,
                ReleaseDate: `releaseDate-${sSuffix}`,
                DiscontinuedDate: `discontinuedDate-${sSuffix}`,
                Rating: `rating-${sSuffix}`,
                Price: `price-${sSuffix}`
            };

            const aKeys = Object.keys(oIdObj);

            let bIsValid = true;
            for(let i = 0; i < aKeys.length; i++) {
                const sProductKey = aKeys[i];
                const oInput = oController.byId(oIdObj[sProductKey]);

                if(oFormData[sProductKey] == null || oFormData[sProductKey] === "") {
                    oInput.setValueState("Error");
                    oInput.setValueStateText(oController.getText("productEmptyProductsError"));

                    bIsValid = false;
                } else {
                    oInput.setValueState("None");
                }
            }

            if(!bIsValid) {
                MessageBox.error(oController.getText("emptyFields"));
                return false;
            }

            const sName = (oFormData.Name || "").trim();
            if (sName.length < iMin || sName.length > iMax) {
                MessageBox.error(oController.getText("validateLength", [oController.getText("productFieldName"), iMin, iMax]));
                return false;
            }

            const sDescription = (oFormData.Description || "").trim();
            if (sDescription.length < iMin || sDescription.length > iMax) {
                MessageBox.error(oController.getText("validateLength", [oController.getText("productFieldDescription"), iMin, iMax]));
                return false;
            }

            const oReleaseDP = oController.byId(oIdObj.ReleaseDate);
            const dRelease = new Date(oFormData.ReleaseDate);
            if (!oReleaseDP.isValidValue() || !dRelease) {
                MessageBox.error(oController.getText("validateDate", [oController.getText("productReleaseDate"), iMin, iMax]));
                return false;
            }

            const oDiscontinuedDP = oController.byId(oIdObj.DiscontinuedDate);
            const dDiscontinued = new Date(oFormData.DiscontinuedDate);
            if (!oDiscontinuedDP.isValidValue() || !dDiscontinued) {
                MessageBox.error(oController.getText("validateDate", [oController.getText("productDiscontinuedDate"), iMin, iMax]));
                return false;
            }

            if (dDiscontinued < dRelease) {
                MessageBox.error(oController.getText("productDateOrderError"));
                return false;
            }

            const iRating = oFormData.Rating;
            if (iRating === null || isNaN(iRating) || iRating <= 0 || iRating > 10) {
                MessageBox.error(oController.getText("productRatingError"));
                return false;
            }

            const fPrice = oFormData.Price;
            if (fPrice === null || isNaN(fPrice) || fPrice < 0) {
                MessageBox.error(oController.getText("productPriceError"));
                return false;
            }

            return true;
        }
    };
});