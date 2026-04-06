// ─── Hidden Note · Shared i18n Engine ────────────────────────────────────────
// Single source of truth for all translations across POS (/pos) and Portal (/).
// Usage:
//   HN_I18N.t('key')              → translated string for current language
//   HN_I18N.setLang('th')        → change language everywhere (persists + broadcasts)
//   HN_I18N.applyToDom()         → update all [data-i18n] and [data-i18n-placeholder] elements
//   HN_I18N.onLangChange(fn)     → register callback for language changes (cross-tab aware)
//   HN_I18N.currentLang          → current language code ('en'|'th'|'cn')
// ─────────────────────────────────────────────────────────────────────────────

(function (global) {
    'use strict';

    const STORAGE_KEY = 'hn_lang';
    const CHANNEL_NAME = 'hn_lang_sync';

    // ── Translation Dictionary ────────────────────────────────────────────────
    const TRANSLATIONS = {
        en: {
            // ── Auth / Login ──────────────────────────────────────────────────
            username: "Username",
            password: "Password",
            enter: "Enter",
            logout: "Logout",
            logged_in_as: "Logged in as:",
            admin: "Admin",

            // ── POS Core ─────────────────────────────────────────────────────
            new_transaction: "New Transaction",
            current_order: "Current Order",
            empty_order: "No items in order.",
            total: "Total",
            complete_sale: "Complete Sale",
            cancel_order: "Cancel Order",
            all_items: "All Items",
            add_to_order: "Add to Order",
            back: "Back",
            park_tab: "Save to Tab",
            view_tabs: "Active Tabs",
            tab_label: "Name / Table #",

            // ── Payment ───────────────────────────────────────────────────────
            payment: "Payment",
            cash: "Cash",
            bank_transfer: "Bank Transfer",
            debit: "Debit / Tab",
            receipt: "Receipt",
            close: "Close",
            apply_discount: "Apply Discount",
            next_payment: "Next: Payment",

            // ── Member / Patron ───────────────────────────────────────────────
            patron_info: "Patron Information",
            enter_code: "Enter Member Code",
            lookup: "Lookup",
            scan_qr: "Scan QR",
            upload_qr: "Upload QR",
            non_member: "Non-member",
            next_apply_discount: "Next: Apply Discount",
            scan_instruction: "Point camera at QR code.",
            cancel: "Cancel",

            // ── Admin Dashboard ───────────────────────────────────────────────
            admin_dashboard: "Admin Dashboard",
            back_to_pos: "Back to POS",
            approve_members: "Approve Members",
            manage_events: "Manage Events",
            manage_products: "Manage Products",
            manage_stock: "Inventory Dashboard",
            manage_users: "Manage Users",
            manage_patrons: "Manage Patrons",
            daily_report: "Daily Report",
            monthly_summary: "Monthly Summary",
            patron_analytics: "Patron Analytics",
            export_csv: "Export Patrons (CSV)",
            marketing: "Marketing",
            redemption_centre: "Redemption Centre",
            notification_centre: "Notification Centre",
            customize_site: "Customize Patron Site",
            message_centre: "Message Centre",
            send: "Send",

            // ── Inventory ─────────────────────────────────────────────────────
            inventory_title: "Inventory Dashboard",
            inv_search: "Search...",
            inv_filter_low: "Low Stock Only",
            inv_col_id: "ID",
            inv_col_name: "Name",
            inv_col_cat: "Category",
            inv_col_current: "Current Stock",
            inv_col_status: "Status",
            inv_save_bulk: "Save All Changes",

            // ── Events ────────────────────────────────────────────────────────
            event_name: "Event Name",
            event_date: "Event Date",
            start_time: "Start Time",
            end_time: "End Time",
            price: "Price (Debit Only)",
            description: "Description",
            access_tiers: "Accessible to Tiers:",
            select_all: "Select All",
            deselect_all: "Deselect All",
            save_event: "Save Event",

            // ── Portal Landing ────────────────────────────────────────────────
            join_family: "Join the Family",
            register_text: "Register for exclusive access to promotions, events, and member-only perks.",
            enter_firstname: "Enter your first name",
            begin_registration: "Begin Registration",
            already_member: "Already a Member?",
            enter_code_text: "Enter your Member Code to view your personal portal.",
            view_portal: "View My Portal",
            upcoming_events: "Upcoming Events",
            loading_events: "Loading events...",
            no_upcoming_events: "No upcoming events.",
            scan_qr_code: "Scan Your Member QR Code",
            requesting_camera: "Requesting camera access...",

            // ── Portal Nav ────────────────────────────────────────────────────
            nav_profile: "Profile",
            nav_membership: "Membership",
            nav_menu: "Menu",
            nav_events: "Events",
            nav_rewards: "Rewards",
            nav_community: "Community",
            nav_messages: "Messages",
            nav_governance: "Vibe Check",

            // ── Portal General ────────────────────────────────────────────────
            loading_portal: "Loading Your Portal...",
            please_wait: "Please wait a moment.",
            welcome: "Welcome",
            dashboard: "Your personal dashboard.",
            code: "Code",
            tier: "Tier",
            visits: "Visits",
            spent: "Total Spent",

            // ── Profile View ──────────────────────────────────────────────────
            my_events: "My Upcoming Events",
            edit_profile: "Edit Your Profile",
            change_picture: "Change Picture",
            contact_info_request: "Contact Info (Request Change)",
            contact_info_desc: "Changes to email and phone require admin approval for your security.",
            phone: "Phone",
            email: "Email",
            request: "Request",
            personal_details: "Personal Details",
            dob: "Date of Birth",
            origin: "Origin",
            music_genres_label: "Music Genres (Max 3)",
            meditate_label: "Do you meditate?",
            yes: "Yes",
            no: "No",
            social_interests: "Social & Interests",
            interests_hobbies: "Interests / Hobbies",
            religion: "Religion",
            pronouns: "Pronouns",
            social_links: "Social Links",
            social_vis_desc: "Toggle to make social links visible on your community profile.",
            save_changes: "Save Changes",
            saving: "Saving...",
            success_saved: "Profile saved successfully!",
            error: "Error",
            purchase_history: "Purchase History",
            view_details: "View Details",
            no_orders_yet: "No transactions found yet.",
            spending_history: "Spending History",
            no_purchases_yet: "No purchases yet.",

            // ── Membership View ───────────────────────────────────────────────
            tier_entry: "Entry",
            tier_gold: "Gold",
            tier_platinum: "Platinum",
            tier_diamond: "Diamond",
            tier_centurion: "Centurion",
            tier_founding: "Founding Member",
            tier_desc_entry: "The beginning of your journey.",
            tier_desc_gold: "Access to the community and sauna perks.",
            tier_desc_platinum: "Premium status with improved rewards earning.",
            tier_desc_diamond: "Elite status, booking priority and private access.",
            tier_desc_centurion: "The ultimate inner circle access.",
            tier_desc_founding: "Legends who built this house.",
            ben_events: "Access to community events",
            ben_discount: "Discount on food & drink",
            ben_booking: "Event booking priority",
            ben_sauna: "Sauna Access",
            ben_private: "Private Room Booking",
            growth_roadmap: "Growth Roadmap",
            share_code_desc: "Share your code — earn 100 points per approved introduction.",
            earnings_ledger: "Earnings Ledger",
            no_earnings_yet: "No earnings yet.",
            my_network: "My Network",
            no_intros_yet: "No introductions yet.",

            // ── Events View ───────────────────────────────────────────────────
            events_available: "Available Events",
            attendees: "Attendees",
            booked: "Booked",
            book: "Book",
            attending: "Attending",
            not_attending: "Not Attending",
            no_events_for_tier: "No events available for your tier at the moment.",

            // ── Rewards View ──────────────────────────────────────────────────
            rewards_path: "The Path to Rewards",
            points_balance: "You have",
            points: "Points",
            point_rule: "1 Baht spent = 1 Point earned.",
            redeem: "Redeem",
            redemption_history: "Redemption History",
            redeemed_on: "Redeemed on",
            no_redemptions_yet: "No redemptions yet.",
            points_balance_label: "Points Balance",

            // ── Community View ────────────────────────────────────────────────
            community_members: "Community Members",
            connect_with_others: "Connect with other members of the Hidden Note family.",
            from: "From",
            occupation: "Occupation",
            interests: "Interests",
            connect: "Connect",
            no_community_members: "No other members to display at this time.",

            // ── Messages View ─────────────────────────────────────────────────
            message_center: "Message Center",
            chat_with_admin: "Chat with Hidden Note",
            type_message: "Type a message...",
            no_messages_yet: "No messages yet. Say hello ↓",

            // ── Governance View ───────────────────────────────────────────────
            open_proposal: "Open Proposal",
            cast_influence: "Cast Influence",
            no_proposals: "No active proposals at the moment.",
            total_influence: "Total influence cast:",
            governance_intro: "Every share-holder helps shape the path of Hidden Note. Your voting power is determined by your Tier.",

            // ── Registration Form ─────────────────────────────────────────────
            intro_rewards: "Introduction Rewards",
            introduced_by: "Introduced by (Friend's Member Code)",
            required_info: "Required Information",
            first_name: "First Name",
            last_name: "Last Name",
            phone_number: "Phone Number",
            date_of_birth: "Date of Birth",
            place_of_origin: "Place of Origin",
            music_question: "What music genres do you enjoy? (Pick up to 3)",
            meditate_question: "Do you meditate?",
            optional_info: "Optional Information",
            submit_application: "Submit Application",
            submitting: "Submitting your application...",

            // ── Common Status ─────────────────────────────────────────────────
            loading: "Loading...",
            no_data: "No data available.",
            page_not_found: "Page not found",
        },

        th: {
            // ── Auth / Login ──────────────────────────────────────────────────
            username: "ชื่อผู้ใช้",
            password: "รหัสผ่าน",
            enter: "เข้าสู่ระบบ",
            logout: "ออกจากระบบ",
            logged_in_as: "เข้าสู่ระบบโดย:",
            admin: "ผู้ดูแลระบบ",

            // ── POS Core ─────────────────────────────────────────────────────
            new_transaction: "รายการใหม่",
            current_order: "รายการปัจจุบัน",
            empty_order: "ไม่มีสินค้าในรายการ",
            total: "รวมทั้งสิ้น",
            complete_sale: "ยืนยันการขาย",
            cancel_order: "ยกเลิกรายการ",
            all_items: "สินค้าทั้งหมด",
            add_to_order: "เพิ่มรายการ",
            back: "ย้อนกลับ",
            park_tab: "พักบิล",
            view_tabs: "บิลที่พักไว้",
            tab_label: "ชื่อ หรือ เลขโต๊ะ",

            // ── Payment ───────────────────────────────────────────────────────
            payment: "การชำระเงิน",
            cash: "เงินสด",
            bank_transfer: "โอนเงิน",
            debit: "เดบิต / เครดิตร้าน",
            receipt: "ใบเสร็จ",
            close: "ปิด",
            apply_discount: "ใช้ส่วนลด",
            next_payment: "ถัดไป: ชำระเงิน",

            // ── Member / Patron ───────────────────────────────────────────────
            patron_info: "ข้อมูลสมาชิก",
            enter_code: "ใส่รหัสสมาชิก",
            lookup: "ค้นหา",
            scan_qr: "สแกน QR",
            upload_qr: "อัปโหลด QR",
            non_member: "ไม่ใช่สมาชิก",
            next_apply_discount: "ถัดไป: ใช้ส่วนลด",
            scan_instruction: "ส่องกล้องไปที่ QR Code",
            cancel: "ยกเลิก",

            // ── Admin Dashboard ───────────────────────────────────────────────
            admin_dashboard: "แผงควบคุม",
            back_to_pos: "กลับไปยังจุดขาย",
            approve_members: "อนุมัติสมาชิก",
            manage_events: "จัดการกิจกรรม",
            manage_products: "จัดการสินค้า",
            manage_stock: "จัดการสต็อก",
            manage_users: "จัดการผู้ใช้",
            manage_patrons: "จัดการสมาชิก",
            daily_report: "รายงานประจำวัน",
            monthly_summary: "สรุปรายเดือน",
            patron_analytics: "วิเคราะห์สมาชิก",
            export_csv: "ส่งออกสมาชิก (CSV)",
            marketing: "การตลาด",
            redemption_centre: "ศูนย์แลกของรางวัล",
            notification_centre: "การแจ้งเตือน",
            customize_site: "ปรับแต่งเว็บสมาชิก",
            message_centre: "ศูนย์ข้อความ",
            send: "ส่ง",

            // ── Inventory ─────────────────────────────────────────────────────
            inventory_title: "กระดานคุมสต็อก",
            inv_search: "ค้นหา...",
            inv_filter_low: "เฉพาะสินค้าใกล้หมด",
            inv_col_id: "รหัส",
            inv_col_name: "ชื่อสินค้า",
            inv_col_cat: "หมวดหมู่",
            inv_col_current: "สต็อกปัจจุบัน",
            inv_col_status: "สถานะ",
            inv_save_bulk: "บันทึกการเปลี่ยนแปลงทั้งหมด",

            // ── Events ────────────────────────────────────────────────────────
            event_name: "ชื่อกิจกรรม",
            event_date: "วันที่จัด",
            start_time: "เวลาเริ่ม",
            end_time: "เวลาจบ",
            price: "ราคา (หักเดบิต)",
            description: "รายละเอียด",
            access_tiers: "สำหรับระดับ:",
            select_all: "เลือกทั้งหมด",
            deselect_all: "ยกเลิกทั้งหมด",
            save_event: "บันทึกกิจกรรม",

            // ── Portal Landing ────────────────────────────────────────────────
            join_family: "ร่วมเป็นครอบครัวเดียวกับเรา",
            register_text: "สมัครสมาชิกเพื่อรับสิทธิพิเศษ โปรโมชั่น และกิจกรรมเฉพาะสมาชิก",
            enter_firstname: "กรอกชื่อจริงของคุณ",
            begin_registration: "เริ่มต้นลงทะเบียน",
            already_member: "เป็นสมาชิกแล้ว?",
            enter_code_text: "กรอกรหัสสมาชิกเพื่อเข้าสู่พอร์ทัลส่วนตัวของคุณ",
            view_portal: "ดูพอร์ทัลของฉัน",
            upcoming_events: "กิจกรรมเร็วๆ นี้",
            loading_events: "กำลังโหลดกิจกรรม...",
            no_upcoming_events: "ไม่มีกิจกรรมเร็วๆ นี้",
            scan_qr_code: "สแกน QR Code สมาชิกของคุณ",
            requesting_camera: "กำลังขอเข้าถึงกล้อง...",

            // ── Portal Nav ────────────────────────────────────────────────────
            nav_profile: "โปรไฟล์",
            nav_membership: "สถานะสมาชิก",
            nav_menu: "เมนู",
            nav_events: "กิจกรรม",
            nav_rewards: "ของรางวัล",
            nav_community: "ชุมชน",
            nav_messages: "ข้อความ",
            nav_governance: "โหวตชุมชน",

            // ── Portal General ────────────────────────────────────────────────
            loading_portal: "กำลังโหลดพอร์ทัลของคุณ...",
            please_wait: "กรุณารอสักครู่",
            welcome: "ยินดีต้อนรับ",
            dashboard: "แดชบอร์ดส่วนตัวของคุณ",
            code: "รหัส",
            tier: "ระดับ",
            visits: "การเข้าใช้บริการ",
            spent: "ยอดใช้จ่ายรวม",

            // ── Profile View ──────────────────────────────────────────────────
            my_events: "กิจกรรมที่จะมาถึงของฉัน",
            edit_profile: "แก้ไขโปรไฟล์ของคุณ",
            change_picture: "เปลี่ยนรูปภาพ",
            contact_info_request: "ข้อมูลติดต่อ (ขอเปลี่ยนแปลง)",
            contact_info_desc: "การเปลี่ยนแปลงอีเมลและเบอร์โทรต้องได้รับการอนุมัติจากผู้ดูแลระบบ",
            phone: "โทรศัพท์",
            email: "อีเมล",
            request: "ยื่นเรื่อง",
            personal_details: "ข้อมูลส่วนตัว",
            dob: "วันเกิด",
            origin: "ถิ่นกำเนิด",
            music_genres_label: "แนวเพลง (สูงสุด 3 แนว)",
            meditate_label: "คุณนั่งสมาธิหรือไม่?",
            yes: "ใช่",
            no: "ไม่",
            social_interests: "โซเชียลและความสนใจ",
            interests_hobbies: "งานอดิเรก",
            religion: "ศาสนา / ความเชื่อ",
            pronouns: "คำสรรพนาม",
            social_links: "โซเชียลมีเดีย",
            social_vis_desc: "เปิด/ปิด เพื่อให้แสดงในโปรไฟล์ชุมชนของคุณ",
            save_changes: "บันทึกการเปลี่ยนแปลง",
            saving: "กำลังบันทึก...",
            success_saved: "บันทึกสำเร็จ!",
            error: "เกิดข้อผิดพลาด",
            purchase_history: "ประวัติการสั่งซื้อ",
            view_details: "ดูรายละเอียด",
            no_orders_yet: "ยังไม่พบประวัติการสั่งซื้อ",
            spending_history: "ประวัติการใช้จ่าย",
            no_purchases_yet: "ยังไม่มีการซื้อ",

            // ── Membership View ───────────────────────────────────────────────
            tier_entry: "Entry (สมาชิกทั่วไป)",
            tier_gold: "Gold (ทอง)",
            tier_platinum: "Platinum (แพลตตินัม)",
            tier_diamond: "Diamond (ไดมอนด์)",
            tier_centurion: "Centurion",
            tier_founding: "Founding Member (ผู้ร่วมก่อตั้ง)",
            tier_desc_entry: "จุดเริ่มต้นของการเดินทางของคุณ",
            tier_desc_gold: "สิทธิ์เข้าถึงชุมชนและซาวน่า",
            tier_desc_platinum: "สถานะพรีเมียมพร้อมการสะสมรางวัลที่เร็วขึ้น",
            tier_desc_diamond: "สถานะ Elite พร้อมสิทธิ์จองล่วงหน้า",
            tier_desc_centurion: "การเข้าถึงระดับสูงสุด",
            tier_desc_founding: "ตำนานผู้สร้างบ้านหลังนี้",
            ben_events: "เข้าร่วมกิจกรรมชุมชน",
            ben_discount: "ส่วนลดค่าอาหารและเครื่องดื่ม",
            ben_booking: "สิทธิ์จองกิจกรรมล่วงหน้า",
            ben_sauna: "เข้าใช้ซาวน่า",
            ben_private: "จองห้องส่วนตัว",
            growth_roadmap: "เส้นทางการเติบโต",
            share_code_desc: "แชร์รหัสของคุณ — รับ 100 คะแนนต่อการแนะนำสมาชิกที่ได้รับอนุมัติ",
            earnings_ledger: "บัญชีรายได้",
            no_earnings_yet: "ยังไม่มีรายได้",
            my_network: "เครือข่ายของฉัน",
            no_intros_yet: "ยังไม่มีการแนะนำ",

            // ── Events View ───────────────────────────────────────────────────
            events_available: "กิจกรรมที่เปิดจอง",
            attendees: "ผู้เข้าร่วม",
            booked: "จองแล้ว",
            book: "จอง",
            attending: "เข้าร่วม",
            not_attending: "ไม่เข้าร่วม",
            no_events_for_tier: "ไม่มีกิจกรรมสำหรับระดับของคุณในขณะนี้",

            // ── Rewards View ──────────────────────────────────────────────────
            rewards_path: "เส้นทางสู่รางวัล",
            points_balance: "คุณมี",
            points: "คะแนน",
            point_rule: "1 บาท = 1 คะแนน",
            redeem: "แลกรับ",
            redemption_history: "ประวัติการแลกของรางวัล",
            redeemed_on: "แลกเมื่อ",
            no_redemptions_yet: "ยังไม่มีการแลกของรางวัล",
            points_balance_label: "ยอดคะแนน",

            // ── Community View ────────────────────────────────────────────────
            community_members: "สมาชิกในชุมชน",
            connect_with_others: "เชื่อมต่อกับสมาชิกคนอื่นๆ ในครอบครัว Hidden Note",
            from: "จาก",
            occupation: "อาชีพ",
            interests: "ความสนใจ",
            connect: "เชื่อมต่อ",
            no_community_members: "ไม่มีสมาชิกอื่นที่จะแสดงในขณะนี้",

            // ── Messages View ─────────────────────────────────────────────────
            message_center: "ศูนย์ข้อความ",
            chat_with_admin: "คุยกับทางร้าน",
            type_message: "พิมพ์ข้อความ...",
            no_messages_yet: "ยังไม่มีข้อความ กล่าวทักทายได้เลย ↓",

            // ── Governance View ───────────────────────────────────────────────
            open_proposal: "ข้อเสนอที่เปิดอยู่",
            cast_influence: "ลงคะแนน",
            no_proposals: "ไม่มีข้อเสนอที่ใช้งานอยู่ในขณะนี้",
            total_influence: "อิทธิพลทั้งหมดที่ลงคะแนน:",
            governance_intro: "ทุกผู้ถือหุ้นช่วยกำหนดทิศทางของ Hidden Note อำนาจลงคะแนนของคุณขึ้นอยู่กับระดับสมาชิก",

            // ── Registration Form ─────────────────────────────────────────────
            intro_rewards: "รางวัลการแนะนำ",
            introduced_by: "แนะนำโดย (รหัสสมาชิกของเพื่อน)",
            required_info: "ข้อมูลที่จำเป็น",
            first_name: "ชื่อจริง",
            last_name: "นามสกุล",
            phone_number: "หมายเลขโทรศัพท์",
            date_of_birth: "วันเกิด",
            place_of_origin: "ถิ่นกำเนิด",
            music_question: "คุณชอบดนตรีแนวไหน? (เลือกได้สูงสุด 3 แนว)",
            meditate_question: "คุณนั่งสมาธิหรือไม่?",
            optional_info: "ข้อมูลเพิ่มเติม (ไม่บังคับ)",
            submit_application: "ยื่นสมัคร",
            submitting: "กำลังส่งใบสมัคร...",

            // ── Common Status ─────────────────────────────────────────────────
            loading: "กำลังโหลด...",
            no_data: "ไม่มีข้อมูล",
            page_not_found: "ไม่พบหน้านี้",
        },

        cn: {
            // ── Auth / Login ──────────────────────────────────────────────────
            username: "用户名",
            password: "密码",
            enter: "登录",
            logout: "登出",
            logged_in_as: "当前登录:",
            admin: "管理员",

            // ── POS Core ─────────────────────────────────────────────────────
            new_transaction: "新交易",
            current_order: "当前订单",
            empty_order: "订单为空",
            total: "总计",
            complete_sale: "完成交易",
            cancel_order: "取消订单",
            all_items: "所有商品",
            add_to_order: "添加到订单",
            back: "返回",
            park_tab: "保存到记账",
            view_tabs: "查看记账",
            tab_label: "姓名 / 桌号",

            // ── Payment ───────────────────────────────────────────────────────
            payment: "支付",
            cash: "现金",
            bank_transfer: "银行转账",
            debit: "借记 / 记账",
            receipt: "收据",
            close: "关闭",
            apply_discount: "应用折扣",
            next_payment: "下一步: 支付",

            // ── Member / Patron ───────────────────────────────────────────────
            patron_info: "会员信息",
            enter_code: "输入会员代码",
            lookup: "查找",
            scan_qr: "扫描二维码",
            upload_qr: "上传二维码",
            non_member: "非会员",
            next_apply_discount: "下一步: 应用折扣",
            scan_instruction: "将摄像头对准二维码",
            cancel: "取消",

            // ── Admin Dashboard ───────────────────────────────────────────────
            admin_dashboard: "管理面板",
            back_to_pos: "返回销售终端",
            approve_members: "批准会员",
            manage_events: "管理活动",
            manage_products: "管理产品",
            manage_stock: "库存仪表板",
            manage_users: "管理用户",
            manage_patrons: "管理顾客",
            daily_report: "每日报告",
            monthly_summary: "月度摘要",
            patron_analytics: "顾客分析",
            export_csv: "导出会员 (CSV)",
            marketing: "营销",
            redemption_centre: "兑换中心",
            notification_centre: "通知中心",
            customize_site: "自定义网站",
            message_centre: "消息中心",
            send: "发送",

            // ── Inventory ─────────────────────────────────────────────────────
            inventory_title: "库存仪表板",
            inv_search: "搜索...",
            inv_filter_low: "仅显示低库存",
            inv_col_id: "编号",
            inv_col_name: "名称",
            inv_col_cat: "类别",
            inv_col_current: "当前库存",
            inv_col_status: "状态",
            inv_save_bulk: "保存所有更改",

            // ── Events ────────────────────────────────────────────────────────
            event_name: "活动名称",
            event_date: "日期",
            start_time: "开始时间",
            end_time: "结束时间",
            price: "价格 (借记)",
            description: "描述",
            access_tiers: "适用等级:",
            select_all: "全选",
            deselect_all: "全不选",
            save_event: "保存活动",

            // ── Portal Landing ────────────────────────────────────────────────
            join_family: "加入大家庭",
            register_text: "注册以获得独家促销、活动和会员特权。",
            enter_firstname: "输入您的名字",
            begin_registration: "开始注册",
            already_member: "已经是会员？",
            enter_code_text: "输入会员代码查看您的个人门户。",
            view_portal: "查看我的门户",
            upcoming_events: "即将举行的活动",
            loading_events: "正在加载活动...",
            no_upcoming_events: "暂无即将举行的活动。",
            scan_qr_code: "扫描您的会员二维码",
            requesting_camera: "正在请求相机权限...",

            // ── Portal Nav ────────────────────────────────────────────────────
            nav_profile: "个人资料",
            nav_membership: "会员权益",
            nav_menu: "菜单",
            nav_events: "活动",
            nav_rewards: "奖励",
            nav_community: "社区",
            nav_messages: "消息",
            nav_governance: "社群投票",

            // ── Portal General ────────────────────────────────────────────────
            loading_portal: "正在加载您的门户...",
            please_wait: "请稍候。",
            welcome: "欢迎",
            dashboard: "您的个人仪表盘。",
            code: "代码",
            tier: "等级",
            visits: "访问次数",
            spent: "总消费",

            // ── Profile View ──────────────────────────────────────────────────
            my_events: "我的活动",
            edit_profile: "编辑个人资料",
            change_picture: "更改照片",
            contact_info_request: "联系信息（申请更改）",
            contact_info_desc: "出于安全考虑，更改邮箱和电话需要管理员批准。",
            phone: "电话",
            email: "邮箱",
            request: "申请",
            personal_details: "个人详细信息",
            dob: "出生日期",
            origin: "籍贯",
            music_genres_label: "音乐流派（最多 3 个）",
            meditate_label: "您冥想吗？",
            yes: "是",
            no: "否",
            social_interests: "社交与兴趣",
            interests_hobbies: "爱好",
            religion: "宗教 / 信仰",
            pronouns: "代词",
            social_links: "社交链接",
            social_vis_desc: "切换以在您的社区档案中显示社交链接。",
            save_changes: "保存更改",
            saving: "正在保存...",
            success_saved: "保存成功！",
            error: "错误",
            purchase_history: "购买记录",
            view_details: "查看详情",
            no_orders_yet: "暂无交易记录。",
            spending_history: "消费记录",
            no_purchases_yet: "暂无购买记录。",

            // ── Membership View ───────────────────────────────────────────────
            tier_entry: "Entry (入门级)",
            tier_gold: "Gold (黄金)",
            tier_platinum: "Platinum (白金)",
            tier_diamond: "Diamond (钻石)",
            tier_centurion: "Centurion (百夫长)",
            tier_founding: "Founding Member (创始会员)",
            tier_desc_entry: "旅程的起点。",
            tier_desc_gold: "享受社区和桑拿特权。",
            tier_desc_platinum: "高级地位，奖励更丰厚。",
            tier_desc_diamond: "精英地位，享有预订优先权。",
            tier_desc_centurion: "核心圈子的终极访问权。",
            tier_desc_founding: "建造这座房子的传奇人物。",
            ben_events: "参加社区活动",
            ben_discount: "餐饮折扣",
            ben_booking: "活动优先预订",
            ben_sauna: "桑拿使用权",
            ben_private: "私人房间预订",
            growth_roadmap: "成长路线图",
            share_code_desc: "分享您的代码 — 每成功介绍一名会员可获得 100 积分。",
            earnings_ledger: "收益账本",
            no_earnings_yet: "暂无收益。",
            my_network: "我的网络",
            no_intros_yet: "暂无介绍记录。",

            // ── Events View ───────────────────────────────────────────────────
            events_available: "可用活动",
            attendees: "参加者",
            booked: "已预订",
            book: "预订",
            attending: "参加",
            not_attending: "不参加",
            no_events_for_tier: "目前没有适合您等级的活动。",

            // ── Rewards View ──────────────────────────────────────────────────
            rewards_path: "奖励之路",
            points_balance: "您拥有",
            points: "积分",
            point_rule: "每消费 1 泰铢 = 1 积分",
            redeem: "兑换",
            redemption_history: "兑换记录",
            redeemed_on: "兑换于",
            no_redemptions_yet: "暂无兑换记录。",
            points_balance_label: "积分余额",

            // ── Community View ────────────────────────────────────────────────
            community_members: "社区成员",
            connect_with_others: "与 Hidden Note 大家庭的其他成员建立联系。",
            from: "来自",
            occupation: "职业",
            interests: "兴趣",
            connect: "连接",
            no_community_members: "目前没有其他成员可显示。",

            // ── Messages View ─────────────────────────────────────────────────
            message_center: "消息中心",
            chat_with_admin: "联系我们",
            type_message: "输入消息...",
            no_messages_yet: "暂无消息，打个招呼吧 ↓",

            // ── Governance View ───────────────────────────────────────────────
            open_proposal: "开放提案",
            cast_influence: "投票",
            no_proposals: "目前没有活跃提案。",
            total_influence: "已投总影响力：",
            governance_intro: "每位股东都能影响 Hidden Note 的发展方向。您的投票权由会员等级决定。",

            // ── Registration Form ─────────────────────────────────────────────
            intro_rewards: "介绍奖励",
            introduced_by: "由谁介绍（朋友的会员代码）",
            required_info: "必填信息",
            first_name: "名字",
            last_name: "姓氏",
            phone_number: "电话号码",
            date_of_birth: "出生日期",
            place_of_origin: "原籍",
            music_question: "您喜欢什么音乐流派？（最多选 3 个）",
            meditate_question: "您冥想吗？",
            optional_info: "可选信息",
            submit_application: "提交申请",
            submitting: "正在提交申请...",

            // ── Common Status ─────────────────────────────────────────────────
            loading: "加载中...",
            no_data: "暂无数据。",
            page_not_found: "页面未找到",
        }
    };

    // ── State ─────────────────────────────────────────────────────────────────
    let _currentLang = localStorage.getItem(STORAGE_KEY) || 'en';
    const _callbacks = [];

    // ── BroadcastChannel for cross-tab sync ───────────────────────────────────
    let _channel = null;
    try {
        _channel = new BroadcastChannel(CHANNEL_NAME);
        _channel.onmessage = (e) => {
            if (e.data && e.data.lang && e.data.lang !== _currentLang) {
                _currentLang = e.data.lang;
                _applyToDom();
                _callbacks.forEach(fn => fn(_currentLang));
            }
        };
    } catch (_) {
        // BroadcastChannel not supported (very old browsers) — graceful degradation
    }

    // ── Core Functions ────────────────────────────────────────────────────────
    function _t(key) {
        const dict = TRANSLATIONS[_currentLang];
        return (dict && dict[key] !== undefined) ? dict[key] : key;
    }

    function _applyToDom() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.dataset.i18n;
            el.textContent = _t(key);
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            el.placeholder = _t(el.dataset.i18nPlaceholder);
        });
        document.querySelectorAll('[data-i18n-title]').forEach(el => {
            el.title = _t(el.dataset.i18nTitle);
        });
        document.querySelectorAll('.language-selector').forEach(sel => {
            sel.value = _currentLang;
        });
    }

    function _setLang(lang) {
        if (!TRANSLATIONS[lang]) return;
        _currentLang = lang;
        localStorage.setItem(STORAGE_KEY, lang);
        _applyToDom();
        _callbacks.forEach(fn => fn(lang));
        // Broadcast to other tabs
        if (_channel) _channel.postMessage({ lang });
    }

    // ── Public API ────────────────────────────────────────────────────────────
    global.HN_I18N = {
        t: _t,
        setLang: _setLang,
        applyToDom: _applyToDom,
        onLangChange: (fn) => _callbacks.push(fn),
        get currentLang() { return _currentLang; },
        get languages() { return Object.keys(TRANSLATIONS); },
        STORAGE_KEY
    };

    // Auto-apply on load
    document.addEventListener('DOMContentLoaded', _applyToDom);

})(window);