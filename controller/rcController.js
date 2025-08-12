const axios = require("axios");
require('dotenv').config();

exports.getChassisRCAdvanceV2 = async (req, res) => {
  const { chassis_no } = req.body;
  const expectedAuthKey = process.env.AUTH_KEY;
  // const consent = process.env.CONSENT;
  // const consent_text = process.env.CONSENT_TEXT;
  const consent = "Y";
  const consent_text = "We confirm obtaining valid customer consent to access/process their Chassis Number. Consent remains valid, informed, and unwithdrawn.";
  
 

  // Input validations

  if (!("chassis_no" in req.body)) {
    return res.status(301).json({
      status: 301,
      message: "Internal server error. Please try again later or contact support if the issue persists."

    });
  }

  // if (!chassis_no || chassis_no.trim() === "") {
  //   return res.status(302).json({
  //     status: 302,
  //     message: "chassis_no is missing. Please provide a valid chassis number.",
  //     result: {},
  //   });
  // }
  



  try {
   

    //  Call the vendor API
    const vendorRes = await axios.post(
      "https://prod.befisc.com/WL3C",
      { chassis_no, consent, consent_text},
      {
        headers: {
          authkey: expectedAuthKey,
         
        }
      }
    );
    const data = vendorRes.data;

    // Handle vendor‐side errors by their status/response_id
    if (data.status == 2) {
      return res.status(200).json({
        status: 200,
        response_id: 1006,
        message: "No Record Found",
        result: {}
      });
    }

    console.log(data.status)
    if (data.status == 3) {
      return res.status(200).json({
        status: 204,
        response_id: 1003,
        message: "Invalid chassis number format. Please ensure the chassis number follows the correct structure and try again."
      });
    }
    switch (data.status) {
      
      case 401:
        return res.status(401).json({
          status: 401,
          message: "Authentication failed. Auth key is missing or invalid."
        });
      case 402:
        return res.status(402).json({
          status: 402,
          message:
            "Access denied. Your account does not have the required privileges to access this API."
        });
      case 403:
        return res.status(403).json({
          status: 403,
          message:
            "Request limit exceeded. You have reached the maximum number of allowed API calls."
        });
      case 301:
        return res.status(303).json({
          status: 301,
          message: "Parameter Missing/ Consent missing or invalid."

        });
    
      case 302:
        return res.status(302).json({
          status: 302,
          message:
            "Upstream data source is currently unavailable. Please try again later."
        });
    }

    // Success (status === 1)
    if (data.status === 1 && data.result) {
      const r = data.result;
      return res.status(200).json({
        status: 200,
        response_id: 1001,
        message: "Success",
        result: {
          vehicleDetails: {
            registrationNumber: r.registration_number,
            registrationDate: r.registration_date,
            registrationLocation: r.registration_location,
            stateCode: r.state_code,
            vehicleType: r.vehicle_type,
            vehicleCategory: r.vehicle_category,
            vehicleClassDescription: r.vehicle_class_description,
            vehicleColor: r.vehicle_color,
            makeModel: r.vehicle_make_model,
            maker: r.vehicle_maker_description,
            manufacturedDate: r.vehicle_manufactured_date,
            fuelType: r.vehicle_fuel_description,
            cubicCapacity: r.vehicle_cubic_capacity,
            grossWeight: r.vehicle_gross_weight,
            unladenWeight: r.vehicle_unladen_weight,
            wheelbase: r.vehicle_wheelbase,
            numberOfCylinders: r.vehicle_number_of_cylinders,
            seatingCapacity: r.vehicle_seating_capacity,
            sleeperCapacity: r.vehicle_sleeper_capacity,
            standCapacity: r.vehicle_stand_capacity,
            bodyType: r.body_type_description,
            norms: r.norms_description,
            chassisNumber: r.chassis_number,
            engineNumber: r.engine_number,
            fitUpto: r.fit_upto,
            expiryDate: r.expiry_date,
            vehicleAge: r.vehicle_age
          },
          ownershipDetails: {
            ownerNumber: r.vehicle_owner_number,
            ownerName: r.user_name,
            fatherName: r.father_name,
            permanentAddress: r.user_permanent_address,
            presentAddress: r.user_present_address,
            vehicleFinanced: r.vehicle_financed,
            financer: r.financer,
            commercialStatus: r.commercial_status
          },
          insuranceDetails: {
            policyNumber: r.insurance?.policyNumber,
            company: r.insurance?.company,
            validTill: r.insurance?.validTill,
            expired: r.insurance_expired
          },
          permitDetails: {
            permitNumber: r.permit_number,
            permitType: r.permit_type,
            permitIssuedDate: r.permit_issued_date,
            permitStartDate: r.permit_start_date,
            permitExpiryDate: r.permit_expiry_date,
            nationalPermitNumber: r.national_permit_number,
            nationalPermitIssuedBy: r.national_permit_issued_by,
            nationalPermitExpiryDate: r.national_permit_expiry_date
          },
          pollutionDetails: {
            puccNumber: r.pucc_no,
            puccExpiryDate: r.pucc_expiry_date
          },
          taxDetails: {
            taxUpto: r.tax_upto
          },
          statusDetails: {
            registrationStatus: r.status,
            statusAsOn: r.status_as_on,
            blacklistStatus: r.blacklist_status,
            nocDetails: r.noc_details,
            source: r.source,
            rtoCode: r.rto_code
          },
          meta: {
            monthYearRemainingForInsurance: r.month_year_remaining_for_insurance_exp,
            fitnessExpired: r.vehicle_fitness_expired,
            city: r.city,
            state: r.state
          }
        }
      });
    }

    //  Fallback for anything else
    return res.status(500).json({
      status: 500,
      message: "Unknown response from vendor API."
    });
  } catch (err) {
    // Network / Axios errors
    const code = err.response?.status || 500;
    const msg =
      err.response?.data?.message ||
      "Internal server error. Please try again later or contact support if the issue persists.";
    return res.status(code).json({ status: code, message: msg });
  }
};

exports.getRCAdvance = async (req, res) => {
  const { vehicle_no } = req.body;
  const authkey = process.env.AUTH_KEY;
  const API_URL = "https://rc-advance.befisc.com/"

  if (!("vehicle_no" in req.body)) {
    return res.status(301).json({
      status: 301,
      message: "Parameter Missing/ Consent missing or invalid"

    });
  }

  // if (!vehicle_no || vehicle_no.trim() === "") {
  //   return res.status(302).json({
  //     status: 302,
  //     message: "vehicle_no is missing. Please provide a valid vehicle number.",
  //     result: {},
  //   });
  // }

  try {
    const response = await axios.post(
     API_URL,
      { vehicle_no },
      {
        headers: {
          authkey: authkey,
        },
      }
    );

    const { data } = response;
    const vendorStatusCode = data.status;
    const vendorResult = data.result || {};

    if (data.status === 302) {
      return res.status(302).json({
        status: 302,
        message: "Vehicle Number is required",
        result: data.result || {},
      });
    }

    console.log(data.status)
    // Updated response mapping as per shared table
    const responseMap = {
      1: {
        http: 200,
        response_id: "1001",
        message: "Successful result",
        includeResult: true,
      },
      2: {
        http: 200,
        response_id: "1002",
        message: "Invalid ID number or combination of inputs",
        includeResult: false,
      },
      3: {
        http: 200,
        response_id: "1003",
        message: "Multiple records found for the given input.",
        includeResult: false,
      },
      4: {
        http: 200,
        response_id: "1004",
        message: "Partial record found for the given input.",
        includeResult: false,
      },
      5: {
        http: 200,
        response_id: "1005",
        message: "Duplicate transaction detected.",
        includeResult: false,
      },
      6: {
        http: 201,
        response_id: "1006",
        message: "Number of inputs exceeded. Please limit the number of input parameters as per API guidelines.",
        includeResult: false,
      },
    
    };

    const mapped = responseMap[vendorStatusCode];

    if (!mapped) {
      return res.status(301).json({
        status: 301,
        message: "Internal server error. Please try again later or contact support if the issue persists.",
      });
    }

    console.log(data.status);

    const { http, response_id, message, includeResult } = mapped;

    const customResult = {
      result: {
        mmvResponse: vendorResult.mmvResponse || null,
        presentAddress: vendorResult.user_present_address || null,
        permanentAddress: vendorResult.user_permanent_address || null,
        owner: vendorResult.user_name || null,
        ownerNumber: vendorResult.vehicle_owner_number || null,
        ownerFathersName: vendorResult.father_name || null,

        vehicle: {
          number: vendorResult.registration_number || null,
          fuelType: vendorResult.vehicle_fuel_description || null,
          normsDesc: vendorResult.norms_description || null,
          vehicleMMV: vendorResult.vehicle_make_model || null,
          companyName: vendorResult.vehicle_maker_description || null,
          modelName: vendorResult.vehicle_make_model || null,
          category: vendorResult.vehicle_category || null,
          color: vendorResult.vehicle_color || null,
          chassis: vendorResult.chassis_number || null,
          class: vendorResult.vehicle_class_description || null,
          engine: vendorResult.engine_number || null,
          manufacturingDate: vendorResult.vehicle_manufactured_date || null,
          cubicCapacity: vendorResult.vehicle_cubic_capacity || null,
          grossWeight: vendorResult.vehicle_gross_weight || null,
          unladenWeight: vendorResult.vehicle_unladen_weight || null,
          noCyl: vendorResult.vehicle_number_of_cylinders || null,
          seatCap: vendorResult.vehicle_seating_capacity || null,
          wheelBase: vendorResult.vehicle_wheelbase || null,
        },

        hypotecationDetail: {
          isFinanced: vendorResult.vehicle_financed || false,
          financier: vendorResult.financer || null,
        },

        registrationDetail: {
          blacklistStatus: vendorResult.blacklist_status || null,
          rcStatusAsOn: vendorResult.status_as_on || null,
          rcStatus: vendorResult.status || null,
          authority: vendorResult.registration_location || null,
          RTOCode: vendorResult.rto_code || null,
          date: vendorResult.registration_date || null,
          expiryDate: vendorResult.fit_upto || null,
          number: vendorResult.registration_number || null,
          nocDetails: vendorResult.noc_details || null,
          taxUpto: vendorResult.tax_upto || null,
        },

        insurance: {
          policyNumber: vendorResult.insurance?.policy_number || null,
          company: vendorResult.insurance?.company || null,
          validTill: vendorResult.insurance?.expiry_date || null,
        },

        pucc: {
          number: vendorResult.pucc_no || null,
          upto: vendorResult.pucc_expiry_date || null,
        }
      }
    };

    return res.status(http).json({
      status: http,
      response_id: response_id,
      message,
      result: includeResult ? customResult : {},
    });

  } catch (error) {
    const status = error.response?.status || 500;
    const apiMessage = error.response?.data?.message || "Internal server error.";

   

    const fallbackMap = {
      401: "Authentication failed. Auth key is missing or invalid.",
      402: "Access denied. Your account does not have the required privileges to access this API.",
      403: "Request limit exceeded. You have reached the maximum number of allowed API calls.",
    };

    

    return res.status(fallbackMap[status] ? status : 301).json({
      status: fallbackMap[status] ? status : 301,
      message: fallbackMap[status] || "Internal server error. Please try again later or contact support if the issue persists.",
    });
  }
};
