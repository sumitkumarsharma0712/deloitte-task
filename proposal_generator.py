import os
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn

def create_element(name):
    return OxmlElement(name)

def set_cell_background(cell, hex_color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('w:top', top), ('w:bottom', bottom), ('w:left', left), ('w:right', right)]:
        node = OxmlElement(m)
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def add_callout(doc, text):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = table.cell(0, 0)
    set_cell_background(cell, "F2F4F8")
    set_cell_margins(cell, top=140, bottom=140, left=200, right=200)
    
    # Left border only (thick blue line)
    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = OxmlElement('w:tcBorders')
    
    left = OxmlElement('w:left')
    left.set(qn('w:val'), 'single')
    left.set(qn('w:sz'), '24') # 3pt
    left.set(qn('w:space'), '0')
    left.set(qn('w:color'), '1F4E79') # Dark Blue
    tcBorders.append(left)
    
    for side in ['top', 'bottom', 'right']:
        border = OxmlElement(f'w:{side}')
        border.set(qn('w:val'), 'none')
        tcBorders.append(border)
    tcPr.append(tcBorders)
    
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run(text)
    run.font.name = 'Calibri'
    run.font.size = Pt(11)
    run.font.italic = True
    run.font.color.rgb = RGBColor(0x33, 0x33, 0x33)

def generate_proposal():
    doc = Document()
    
    # Page setup
    for section in doc.sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)
        
    # Styles config
    styles = doc.styles
    
    # Custom colors
    PRIMARY_COLOR = RGBColor(0x1F, 0x4E, 0x79) # Deep Blue
    SECONDARY_COLOR = RGBColor(0x59, 0x59, 0x59) # Slate Grey
    TEXT_COLOR = RGBColor(0x26, 0x26, 0x26) # Dark Charcoal
    
    # Configure Normal Style
    normal_style = styles['Normal']
    normal_style.font.name = 'Calibri'
    normal_style.font.size = Pt(11)
    normal_style.font.color.rgb = TEXT_COLOR
    
    # ================= COVER PAGE =================
    # Title Spacer
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_before = Pt(72)
    
    # Document Title
    title_p = doc.add_paragraph()
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_run = title_p.add_run("DEVELOPMENT PROPOSAL")
    title_run.font.name = 'Calibri'
    title_run.font.size = Pt(28)
    title_run.font.bold = True
    title_run.font.color.rgb = PRIMARY_COLOR
    title_p.paragraph_format.space_after = Pt(6)
    
    subtitle_p = doc.add_paragraph()
    subtitle_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sub_run = subtitle_p.add_run("Private Machine Telemetry & Health Dashboard")
    sub_run.font.name = 'Calibri'
    sub_run.font.size = Pt(16)
    sub_run.font.italic = True
    sub_run.font.color.rgb = SECONDARY_COLOR
    subtitle_p.paragraph_format.space_after = Pt(144)
    
    # Client info block
    info_table = doc.add_table(rows=4, cols=2)
    info_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    labels = ["Prepared For:", "Project Client:", "Prepared By:", "Date:"]
    values = ["Daikibo Industrials Co., Ltd.", "Daikibo Intranet Operations Group", "Lead Solutions Architect & Engineering Team", "June 5, 2026"]
    
    for i in range(4):
        # Format labels
        cell_lbl = info_table.cell(i, 0)
        p_lbl = cell_lbl.paragraphs[0]
        p_lbl.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        r_lbl = p_lbl.add_run(labels[i])
        r_lbl.font.bold = True
        r_lbl.font.color.rgb = SECONDARY_COLOR
        p_lbl.paragraph_format.space_after = Pt(6)
        
        # Format values
        cell_val = info_table.cell(i, 1)
        p_val = cell_val.paragraphs[0]
        p_val.alignment = WD_ALIGN_PARAGRAPH.LEFT
        r_val = p_val.add_run("  " + values[i])
        r_val.font.color.rgb = TEXT_COLOR
        p_val.paragraph_format.space_after = Pt(6)
        
    doc.add_page_break()
    
    # ================= 1. OVERVIEW =================
    h1 = doc.add_paragraph()
    h1.paragraph_format.space_before = Pt(18)
    h1.paragraph_format.space_after = Pt(6)
    run_h1 = h1.add_run("1. Executive Overview")
    run_h1.font.name = 'Calibri'
    run_h1.font.size = Pt(18)
    run_h1.font.bold = True
    run_h1.font.color.rgb = PRIMARY_COLOR
    
    p = doc.add_paragraph(
        "Daikibo Industrials operates four modern manufacturing facilities globally: Tokyo (Meiyo), Osaka (Seiko), Berlin, and Shenzhen. "
        "Across these locations, Daikibo collects telemetry from nine critical industrial machines in each factory, resulting in a total of 36 monitored devices. "
        "Currently, this telemetry data is stored in disjointed formats, presenting a significant hurdle for operations supervisors who need immediate visibility into machine performance and breakdown histories."
    )
    p.paragraph_format.space_after = Pt(10)
    p.paragraph_format.line_spacing = 1.15
    
    p2 = doc.add_paragraph(
        "This proposal outlines the design and implementation of a private, intranet-only Telemetry and Health Status Dashboard. "
        "The proposed system will unify the telemetry data from all 36 devices into a single, cohesive, web-based interface. "
        "By delivering real-time status updates and breakdown analytics directly to internal stakeholders, Daikibo will minimize factory downtime, streamline maintenance dispatch workflows, and establish a robust foundation for predictive maintenance programs."
    )
    p2.paragraph_format.space_after = Pt(14)
    p2.paragraph_format.line_spacing = 1.15
    
    add_callout(doc, "Key Goal: Implement a secure, unified single-page dashboard accessible strictly within Daikibo's corporate intranet, synchronized with company-wide Active Directory credentials, supporting expandable views at both the factory and device level.")
    
    doc.add_paragraph().paragraph_format.space_after = Pt(12)
    
    # ================= 2. PROJECT SCOPE =================
    h2 = doc.add_paragraph()
    h2.paragraph_format.space_before = Pt(18)
    h2.paragraph_format.space_after = Pt(6)
    run_h2 = h2.add_run("2. Scope of Work")
    run_h2.font.name = 'Calibri'
    run_h2.font.size = Pt(18)
    run_h2.font.bold = True
    run_h2.font.color.rgb = PRIMARY_COLOR
    
    p = doc.add_paragraph(
        "The project scope encompasses all aspects of front-end development, back-end data integration, security enforcement, and corporate authentication alignment. "
        "The system architecture is structured to ensure zero exposure to the public internet, satisfying the client's stringent data security guidelines."
    )
    p.paragraph_format.space_after = Pt(10)
    
    # Subsections
    sub1 = doc.add_paragraph()
    sub_run1 = sub1.add_run("2.1. Network Security & Intranet-Only Access")
    sub_run1.font.bold = True
    sub_run1.font.size = Pt(13)
    sub_run1.font.color.rgb = SECONDARY_COLOR
    sub1.paragraph_format.space_before = Pt(12)
    sub1.paragraph_format.space_after = Pt(4)
    
    p = doc.add_paragraph(
        "The application will be deployed entirely within Daikibo's corporate intranet. "
        "Access is restricted to internal IP ranges, and external connections will require active VPN tunnels. "
        "As illustrated in Figure 1 (High-Level Network and Authentication Flow), telemetry collectors located at each factory (Meiyo, Seiko, Berlin, and Shenzhen) "
        "will push data directly to the central intranet application server via secure internal routes."
    )
    p.paragraph_format.space_after = Pt(10)
    
    sub2 = doc.add_paragraph()
    sub_run2 = sub2.add_run("2.2. Single Sign-On (SSO) Authentication Sync")
    sub_run2.font.bold = True
    sub_run2.font.size = Pt(13)
    sub_run2.font.color.rgb = SECONDARY_COLOR
    sub2.paragraph_format.space_before = Pt(12)
    sub2.paragraph_format.space_after = Pt(4)
    
    p = doc.add_paragraph(
        "To ensure a seamless user experience and strict access management, the dashboard will integrate with Daikibo's internal Active Directory/LDAP authentication server. "
        "Users will leverage their existing company-wide corporate credentials to log in, eliminating the need for a separate database of application-specific credentials. "
        "Authentication status checks and user permissions will be handled dynamically via security tokens, as depicted in the authentication layer of Figure 1."
    )
    p.paragraph_format.space_after = Pt(10)
    
    sub3 = doc.add_paragraph()
    sub_run3 = sub3.add_run("2.3. Single-Page Collapsible User Interface")
    sub_run3.font.bold = True
    sub_run3.font.size = Pt(13)
    sub_run3.font.color.rgb = SECONDARY_COLOR
    sub3.paragraph_format.space_before = Pt(12)
    sub3.paragraph_format.space_after = Pt(4)
    
    p = doc.add_paragraph(
        "The front-end interface consists of a highly responsive, single-page application (SPA). "
        "The layout adopts an accordion structure that is collapsible and expandable at multiple layers:"
    )
    p.paragraph_format.space_after = Pt(4)
    
    bullets = [
        ("Factory Level Accordion: ", "Users can expand or collapse the view for each of the four factories. When collapsed, the factory header displays a summary status (e.g., 'All Systems Operational' or '2 Warnings, 1 Breakdown')."),
        ("Device Level Accordion: ", "Expanding a factory row reveals the list of its 9 machines. Each machine shows its current status (Operational, Warning, Offline, or Down) along with real-time telemetry metrics."),
        ("Status History Timeline: ", "Expanding a specific machine row opens a detailed sub-panel showcasing a chronological list of status changes and historical telemetry logs, enabling supervisors to identify recurring faults.")
    ]
    
    for prefix, text in bullets:
        bp = doc.add_paragraph(style='List Bullet')
        bp.paragraph_format.space_after = Pt(4)
        run_pref = bp.add_run(prefix)
        run_pref.bold = True
        run_pref.font.color.rgb = TEXT_COLOR
        run_text = bp.add_run(text)
        run_text.font.color.rgb = TEXT_COLOR
        
    p = doc.add_paragraph(
        "This hierarchical presentation is visualised in Figure 2 (UI Wireframe Mockup), which shows the grid-like structural arrangement "
        "and collapsible accordions designed to optimize information density for control-room monitors."
    )
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(14)
    
    doc.add_page_break()
    
    # ================= 3. ESTIMATES =================
    h3 = doc.add_paragraph()
    h3.paragraph_format.space_before = Pt(18)
    h3.paragraph_format.space_after = Pt(6)
    run_h3 = h3.add_run("3. Project Resource & Effort Estimates")
    run_h3.font.name = 'Calibri'
    run_h3.font.size = Pt(18)
    run_h3.font.bold = True
    run_h3.font.color.rgb = PRIMARY_COLOR
    
    p = doc.add_paragraph(
        "The estimated effort required for the implementation of the Daikibo Telemetry Dashboard is 140 man-hours. "
        "This includes comprehensive phases covering requirements gathering, interface design, database design, back-end integration, active directory sync, QA testing, and intranet deployment. "
        "The detailed breakdown of these hours is provided in Table 1."
    )
    p.paragraph_format.space_after = Pt(12)
    
    # Table 1: Effort Breakdown
    table = doc.add_table(rows=6, cols=3)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    
    headers = ["Project Phase & Tasks", "Description", "Estimated Effort"]
    col_widths = [Inches(2.0), Inches(3.2), Inches(1.3)]
    
    # Header styling
    hdr_cells = table.rows[0].cells
    for i in range(3):
        hdr_cells[i].text = headers[i]
        set_cell_background(hdr_cells[i], "1F4E79")
        set_cell_margins(hdr_cells[i], top=120, bottom=120, left=120, right=120)
        p = hdr_cells[i].paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT if i < 2 else WD_ALIGN_PARAGRAPH.RIGHT
        for run in p.runs:
            run.font.bold = True
            run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
            
    rows_data = [
        ("Phase 1: Architecture & UI/UX Design", "Defining database schemas, setting up telemetry integration pipelines, and designing collapsible UI mockups.", "25 Hours"),
        ("Phase 2: Front-end SPA Development", "Implementing responsive layouts, collapsible accordions at factory/device levels, and historical status components.", "45 Hours"),
        ("Phase 3: Back-end & Telemetry Sync", "Building the API layer to unify telemetry from the 4 factories and syncing LDAP/Active Directory SSO authentication.", "30 Hours"),
        ("Phase 4: QA, Testing, & Integration", "Performing intranet security audits, simulated load testing for 36 telemetry streams, and cross-browser quality checks.", "25 Hours"),
        ("Phase 5: Deployment & Configuration", "Deploying to Daikibo's internal IIS/Apache servers, configuring security certs, and final intranet verification.", "15 Hours")
    ]
    
    for idx, (phase, desc, hours) in enumerate(rows_data):
        row_cells = table.rows[idx+1].cells
        row_cells[0].text = phase
        row_cells[1].text = desc
        row_cells[2].text = hours
        
        # Zebra striping
        bg_color = "F2F4F8" if idx % 2 == 1 else "FFFFFF"
        
        for i in range(3):
            set_cell_background(row_cells[i], bg_color)
            set_cell_margins(row_cells[i], top=100, bottom=100, left=120, right=120)
            p = row_cells[i].paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT if i < 2 else WD_ALIGN_PARAGRAPH.RIGHT
            for run in p.runs:
                run.font.size = Pt(10)
                run.font.color.rgb = TEXT_COLOR
                if i == 0:
                    run.font.bold = True
                    
    # Total row
    total_p = doc.add_paragraph()
    total_p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    total_p.paragraph_format.space_before = Pt(8)
    total_p.paragraph_format.space_after = Pt(14)
    run_tot = total_p.add_run("Total Estimated Effort: 140 Hours")
    run_tot.font.bold = True
    run_tot.font.size = Pt(12)
    run_tot.font.color.rgb = PRIMARY_COLOR
    
    # ================= 4. TIMELINE =================
    h4 = doc.add_paragraph()
    h4.paragraph_format.space_before = Pt(18)
    h4.paragraph_format.space_after = Pt(6)
    run_h4 = h4.add_run("4. Project Timeline & Milestones")
    run_h4.font.name = 'Calibri'
    run_h4.font.size = Pt(18)
    run_h4.font.bold = True
    run_h4.font.color.rgb = PRIMARY_COLOR
    
    p = doc.add_paragraph(
        "To ensure a structured and timely delivery, a four-week development cycle is proposed. "
        "Progress will be monitored via weekly milestone reviews with Daikibo's IT Operations Group."
    )
    p.paragraph_format.space_after = Pt(10)
    
    milestones = [
        ("Milestone 1: Architectural Sign-off & UI Wireframes (End of Week 1)", 
         "Completion of data transformation schemas, API contracts, and approved front-end mockups. "
         "This milestone ensures absolute alignment on the dashboard's design before coding begins."),
        ("Milestone 2: Functional Dashboard Prototype (End of Week 2)", 
         "Completion of the front-end SPA. The interface will feature functional collapsible factory/device containers "
         "populated with simulated static telemetry data for manual UI review."),
        ("Milestone 3: SSO Sync & Telemetry Pipeline Integration (End of Week 3)", 
         "Full integration of the dashboard with the corporate authentication server. "
         "Active telemetry pipelines from Meiyo, Seiko, Berlin, and Shenzhen will be connected to the UI."),
        ("Milestone 4: User Acceptance Testing & Deployment (End of Week 4)", 
         "Completion of rigorous internal penetration tests, system performance audits, and bug resolution. "
         "Final deployment of the application on the intranet server and official project hand-off.")
    ]
    
    for title, desc in milestones:
        mp = doc.add_paragraph()
        mp.paragraph_format.space_after = Pt(2)
        run_t = mp.add_run("• " + title)
        run_t.font.bold = True
        run_t.font.color.rgb = PRIMARY_COLOR
        
        md = doc.add_paragraph()
        md.paragraph_format.left_indent = Inches(0.25)
        md.paragraph_format.space_after = Pt(8)
        run_d = md.add_run(desc)
        run_d.font.color.rgb = TEXT_COLOR
        
    doc.add_paragraph().paragraph_format.space_after = Pt(10)
    
    # ================= 5. SUPPORT =================
    h5 = doc.add_paragraph()
    h5.paragraph_format.space_before = Pt(18)
    h5.paragraph_format.space_after = Pt(6)
    run_h5 = h5.add_run("5. Product Support & SLA")
    run_h5.font.name = 'Calibri'
    run_h5.font.size = Pt(18)
    run_h5.font.bold = True
    run_h5.font.color.rgb = PRIMARY_COLOR
    
    p = doc.add_paragraph(
        "Upon successful deployment, Daikibo Industrials will transition into our continuous product support program. "
        "This program is designed to guarantee high system availability and adapt the dashboard to Daikibo's evolving operational needs."
    )
    p.paragraph_format.space_after = Pt(8)
    
    sup_bullets = [
        ("SLA-Driven Bug Fixes: ", "A dedicated support channel will be established. Critical issues (e.g., telemetry sync failures or authentication blockages) will carry a 4-hour response time and a 24-hour resolution target."),
        ("Routine Server Maintenance: ", "Monthly maintenance windows will be scheduled to check server health, apply operating system security patches, and audit intranet network firewall logs."),
        ("Continuous Enhancement Path: ", "We provide a simplified request workflow for new features (such as custom notification alerts or automated reporting exports) which can be scoped and integrated into minor version releases.")
    ]
    
    for prefix, text in sup_bullets:
        sbp = doc.add_paragraph(style='List Bullet')
        sbp.paragraph_format.space_after = Pt(4)
        run_p = sbp.add_run(prefix)
        run_p.bold = True
        run_p.font.color.rgb = TEXT_COLOR
        run_t = sbp.add_run(text)
        run_t.font.color.rgb = TEXT_COLOR
        
    # Save document
    output_dir = r"C:\Users\Sumit Kumar\.gemini\antigravity\scratch\daikibo-telemetry-proposal"
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    doc_path = os.path.join(output_dir, "Daikibo_Telemetry_Dashboard_Development_Proposal.docx")
    doc.save(doc_path)
    print(f"Document saved successfully to {doc_path}")

if __name__ == "__main__":
    generate_proposal()
