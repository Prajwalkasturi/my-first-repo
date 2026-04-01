import ExcelJS from "exceljs";
import { generateUserData } from "./userFactory";
import path from "path";

export async function generateBulkUserExcel() {
  const outputPath = path.resolve(__dirname, "../tests/UserTemplatedata.xlsx");

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Sheet1");

  // ✅ Exact headers from the real UserTemplate.xlsx — all 16 columns
  sheet.columns = [
    { header: "FirstName",      key: "firstName" },
    { header: "LastName",       key: "lastName" },
    { header: "UserName",       key: "userName" },
    { header: "CountryCode",    key: "countryCode" },
    { header: "PhoneNumber",    key: "phoneNumber" },
    { header: "Email",          key: "email" },
    { header: "Address",        key: "address" },
    { header: "BloodGroupType", key: "bloodGroupType" },
    { header: "Gender",         key: "gender" },
    { header: "PersonalPhoneNo",key: "personalPhoneNo" },
    { header: "GeneralManager", key: "generalManager" },
    { header: "ReportTo",       key: "reportTo" },
    { header: "Department",     key: "department" },     // ✅ was missing
    { header: "Designation",    key: "designation" },    // ✅ was missing
    { header: "BrokerNumber",   key: "brokerNumber" },   // ✅ was missing
    { header: "Description",    key: "description" },    // ✅ was missing
  ];

  for (let i = 0; i < 1; i++) {
    const user = generateUserData();
    sheet.addRow({
      firstName:       user.firstName,
      lastName:        user.lastName,
      userName:        user.username,
      countryCode:     user.countryCode,
      phoneNumber:     user.phoneNumber,
      email:           user.email,
      address:         user.address ?? "",
      bloodGroupType:  user.bloodGroupType ?? "",
      gender:          user.gender ?? "",
      personalPhoneNo: user.personalPhoneNo ?? "",
      generalManager:  user.generalManager ?? "",
      reportTo:        user.reportTo ?? "",
      department:      user.department ?? "",            // ✅ was missing
      designation:     user.designation ?? "",           // ✅ was missing
      brokerNumber:    user.brokerNumber ?? "",          // ✅ was missing
      description:     user.description ?? "",           // ✅ was missing
    });
  }

  await workbook.xlsx.writeFile(outputPath);
  console.log("✅ Bulk upload Excel created with all 16 columns");
}