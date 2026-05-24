from jinja2 import Template


TEMPLATES = {
    1: {
        "name": "Referrer - Referral Form Share",
        "subject": "Internship Referral Form - Please Fill & Share",
        "body": """Hi {{ referrer_name }},

We kindly request you to fill out the attached form and share it with us to proceed with the next steps.

- The candidate can update the basic details
- Other details can be filled by you

Please sign the document and share it to us so we can initiate the internship process.

Regards,
Hexavarsity - Mavericks Team""",
    },
    2: {
        "name": "Candidate - Joining Form & NDA",
        "subject": "Congratulations on being selected for the Hexaware Internship",
        "body": """Dear {{ candidate_name }},

Congratulations on being selected for the Internship at Hexaware!

As part of the internship onboarding process, we require you to sign the Non-Disclosure Agreement (NDA). Please find the attached document, fill out, add your digital signature at the end of document, convert into PDF format, and share the signed PDF document with us.

Kindly ensure that this activity is completed before {{ nda_deadline }}.

Additionally, here are the details of your mentor:
Mentor name: {{ mentor_name }}
Email address: {{ mentor_email }}

Should you have any questions or need assistance, feel free to reach out.

Regards,
Hexavarsity - Mavericks Team""",
    },
    3: {
        "name": "HR - Non-Worker ID Request",
        "subject": "Request for Non-Worker ID Creation",
        "body": """Dear Prasanna,

Internship trainee "{{ candidate_name }}" is selected to do internship in Hexaware from {{ start_date }}.

Please create non worker emp ID for the internship participant "{{ candidate_name }}" to create the generic email ID.

Please find the attached joining form document of the participant.

Also, please find below for other details.
Line Manager: {{ mentor_name }}
Department ID: {{ mentor_department }}
Joining Location: {{ joining_location }}
Project End Date: {{ end_date }}

Regards,
Hexavarsity - Mavericks Team""",
    },
    4: {
        "name": "Candidate - NDA via DocuSign",
        "subject": "NDA Document for Signature - Action Required",
        "body": """Dear {{ candidate_name }},

As part of our onboarding process, we kindly request you to review and sign the Non-Disclosure Agreement (NDA) document. The HR team will be sharing the document with you shortly via DocuSign.

Please keep an eye on your inbox for an email from DocuSign and follow the instructions to complete the signing process at your earliest convenience.

If you have any questions or face any issues accessing the document, feel free to reach out to us.

Thank you for your prompt attention to this matter.

Regards,
Hexavarsity - Mavericks Team""",
    },
    5: {
        "name": "Documentation Complete - Ready to Begin",
        "subject": "Internship Documentation Completed - Ready to Begin!",
        "body": """Dear {{ candidate_name }}, {{ mentor_name }}, and {{ referrer_name }},

I'm happy to inform you that the documentation process for {{ candidate_name }} has been successfully completed.

We are now all set to begin the internship as per the planned schedule. Thank you for your support and cooperation throughout the onboarding process.

Looking forward to a great start and a productive internship journey ahead!

If you have any questions or need further assistance, please feel free to reach out.

Regards,
Hexavarsity - Mavericks Team""",
    },
    6: {
        "name": "Documentation Delay Notice",
        "subject": "Update on Internship Documentation Process",
        "body": """Dear {{ mentor_name }} and {{ referrer_name }},

I hope this message finds you well.

I would like to inform you that there has been a slight delay in completing the documentation process for {{ candidate_name }}'s internship. We are actively working with the candidate to resolve the pending formalities and expect to close this shortly.

We appreciate your patience and support, and we will keep you updated once the process is completed and we're ready to begin as per the plan.

Please feel free to reach out if you have any questions or need further clarification.

Regards,
Hexavarsity - Mavericks Team""",
    },
    7: {
        "name": "Admin & Security - Access Notification",
        "subject": "Internship Participant - Office Access Request",
        "body": """Hi team,

Internship participant "{{ candidate_name }}" will be coming to {{ joining_location }} Hexaware office from {{ start_date }} till {{ end_date }} for his/her internship.

Please allow him/her inside the Hexaware campus. Also, he/she will be bringing his/her personal laptop for the internship work activities.

Dear Vaithee,

Following participant will be coming to {{ joining_location }} Hexaware office from {{ start_date }} till {{ end_date }} for the Internship program.

Need your support to provide temporary ID card and access card for him/her.

Regards,
Hexavarsity - Mavericks Team""",
    },
    8: {
        "name": "Candidate - Official Offer/Confirmation Letter",
        "subject": "Internship Confirmation - Welcome to Hexaware",
        "body": """Dear {{ candidate_name }},

We are delighted to officially confirm your internship position with our organization.

Full Name: {{ candidate_name }}
Email Address: {{ candidate_email }}
Degree: {{ degree }}
College Name: {{ college_name }}
Location: {{ joining_location }}
Mobile No: {{ candidate_mobile }}
Project Duration: {{ duration_months }} months
Start Date: {{ start_date }}
End Date: {{ end_date }}
In Person/Hybrid Internship: In-Person
Mentor: {{ mentor_name }}
Mentor Email ID: {{ mentor_email }}

Please consider this email as proof for your college.

We eagerly anticipate your arrival and look forward to welcoming you on board.

Kindly remember to bring your personal laptop to the office to fulfill your internship responsibilities.

Once your non-worker ID is created, you will be able to connect to the Hexaware network using the "Hex-Byod" Wi-Fi.

Don't hesitate to reach out to your mentor for guidance on your internship tasks and to schedule your work-from-office and work-from-home days.

Feel free to use the information in the attached document when visiting Hexaware's premises.

Looking forward to a productive and successful internship together!

Regards,
Hexavarsity - Mavericks Team""",
    },
    9: {
        "name": "Candidate - Generic Mail ID & Login Credentials",
        "subject": "Generic Mail ID for working with projects and assignments",
        "body": """Dear {{ candidate_name }},

Please find the below email Id details for your internship with Hexaware.

OWA URL: https://outlook.office365.com

Also, please enroll https://art.hexaware.com/ or reach out to Global Service Desk (18001024392 / GSD@hexaware.com) for password reset.

Emp ID: {{ non_worker_id }}
Name: {{ candidate_name }}
Hexaware Email Id: {{ hexaware_email }}

Regards,
Hexavarsity - Mavericks Team""",
    },
    10: {
        "name": "Mentor - Candidate Contact Details",
        "subject": "Intern Hexaware Email ID - For Your Records",
        "body": """Dear {{ mentor_name }},

I hope this email finds you well.

I wanted to inform you that going forward, we will be using the below internship candidate's Hexaware email ID for all communication regarding the internship.

Please update your records accordingly and use the following email address for any correspondence.

Name: {{ candidate_name }}
Hexaware Email Id: {{ hexaware_email }}
College Name: {{ college_name }}
Phone No: {{ candidate_mobile }}
Internship Start Date: {{ start_date }}
Internship End Date: {{ end_date }}
Mentor Name: {{ mentor_name }}

If you have any questions or need further information, feel free to reach out to me.

Thank you for your attention to this matter.

Regards,
Hexavarsity - Mavericks Team""",
    },
    11: {
        "name": "Candidate - Connect with Your Mentor",
        "subject": "Connect with Your Mentor to Begin Your Internship",
        "body": """Dear {{ candidate_name }},

Hope you're doing well.

We're glad to inform you that all formalities have been completed, and you're now ready to begin your internship. Kindly contact your assigned mentor, {{ mentor_name }} ({{ mentor_email }}), to initiate the onboarding and start your internship journey.

Please coordinate with them regarding your start date, initial tasks, and any other guidance you may need.

Wishing you a great start and a successful internship experience!

If you need any assistance, feel free to reach out.

Regards,
Hexavarsity - Mavericks Team""",
    },
    12: {
        "name": "Mentor - Connect with Intern",
        "subject": "Request to Connect with Intern to Begin Internship",
        "body": """Dear {{ mentor_name }},

Hope you're doing well.

I'm pleased to inform you that the documentation process for {{ candidate_name }} has been successfully completed. We're now ready to begin the internship as per the planned schedule.

Kindly connect with the candidate to initiate the onboarding and guide them through the initial steps of the internship. Please let us know if you need any support from our side.

Thank you for your continued support and mentorship.

Regards,
Hexavarsity - Mavericks Team""",
    },
    13: {
        "name": "Mentor - Closure & Extension Reminder",
        "subject": "Internship Closure and ID Revocation - Action Required (if extension needed)",
        "body": """Dear {{ mentor_name }},

Hope you're doing well.

This is to inform you that {{ candidate_name }}'s internship is scheduled to end on {{ end_date }}. As part of the closure process, the intern's system access and ID will be revoked accordingly.

If you require an extension for the internship, please let us know before {{ extension_deadline }}. In case we do not receive a response by then, we will proceed with revoking the ID and consider that no extension is required.

Thank you for your support throughout the internship period. Please feel free to reach out if you have any questions or need assistance.

Regards,
Hexavarsity - Mavericks Team""",
    },
    14: {
        "name": "HR - ID Deactivation Request",
        "subject": "Request to Deactivate Internship Candidate ID",
        "body": """Hi Minjal,

Request your support to deactivate the internship candidate ID below.

Please mark {{ deactivation_date }} as the LWD on priority.

Emp ID: {{ non_worker_id }}
Name: {{ candidate_name }}
Email ID: {{ hexaware_email }}

Regards,
Hexavarsity - Mavericks Team""",
    },
    15: {
        "name": "Candidate - Completion Certificate Application Form",
        "subject": "Internship Completion - Certificate Application Form",
        "body": """Hi {{ candidate_name }},

Please find the attached application form to be filled regarding your internship program.

Kindly fill in the form and share the same as early as possible.

You will receive the Project completion certificate to your personal email address once you share the attached form with us.

Regards,
Hexavarsity - Mavericks Team""",
    },
    16: {
        "name": "Candidate - Completion Certificate Issued",
        "subject": "Internship Completion Certificate - Congratulations!",
        "body": """Dear {{ candidate_name }},

Heartfelt congratulations on the successful completion of your internship with us! It has been a pleasure witnessing your commitment, enthusiasm, and valuable contributions throughout this journey.

We are delighted to share your Internship Completion Certificate, attached to this email, as a testament to your hard work and dedication.

This milestone is worth celebrating! We encourage you to showcase your achievement by posting the certificate on LinkedIn and inspire others by tagging the following individuals.

Your success story can motivate peers and set a benchmark for future aspirants.
- Krishna Balagurunathan
- ShyamalaLakshmi I
- Babu Duraiswamy
- Sowmiya Ramamoorthy

Wishing you continued success in all your endeavors!

Regards,
Hexavarsity - Mavericks Team""",
    },
}


def render_email(template_id: int, context: dict) -> dict:
    tpl = TEMPLATES.get(template_id)
    if not tpl:
        return {"name": "UNKNOWN", "subject": "", "body": ""}
    subject = Template(tpl["subject"]).render(**context)
    body = Template(tpl["body"]).render(**context)
    return {"name": tpl["name"], "subject": subject, "body": body}


def list_templates():
    return [{"id": k, "name": v["name"], "subject": v["subject"]} for k, v in TEMPLATES.items()]
