package com.internchain.company.dto;

import com.internchain.company.CompanySize;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CompanyUpdateRequest {
    private String companyName;
    private CompanySize companySize;
    private String industry;
}
