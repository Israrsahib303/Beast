<?php
require_once __DIR__ . '/../includes/helpers.php';
requireLogin(); // Protect all user pages
$user_balance = getUserBalance($_SESSION['user_id']);
$current_page = basename($_SERVER['PHP_SELF']);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>SMM Panel - <?php echo $GLOBALS['settings']['site_name'] ?? 'SubHub'; ?></title>
    
    <link rel="stylesheet" href="../assets/css/smm_style.css?v=1.0">
    
    <style>
        /* --- Background Fix (White Theme) --- */
        :root {
            --app-bg: #FFFFFF;
            --app-card: #F8F9FA;
            --app-text: #212529;
            --app-text-muted: #6C757D;
        }

        /* --- Popup ko oopar se align kiya --- */
        .modal-overlay {
            align-items: flex-start !important; 
            padding-top: 60px; 
            padding-bottom: 40px; 
            overflow-y: auto; /* Popup ko scrollable banaya */
        }
        .modal-content {
            margin-top: 0; 
            margin-bottom: 0;
        }

        /* --- Stats Box (Refill, Cancel, Time) ka CSS --- */
        .service-stats-box {
            display: grid;
            grid-template-columns: 1fr;
            gap: 10px;
            padding: 15px;
            background-color: rgba(0, 0, 0, 0.03);
            border-radius: 8px;
            margin-top: 15px;
        }
        @media (min-width: 576px) { .service-stats-box { grid-template-columns: 1fr 1fr; } }
        .stat-item { display: flex; align-items: center; gap: 12px; }
        .stat-icon { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .stat-icon svg { width: 18px; height: 18px; stroke-width: 2.5; }
        .stat-icon-time { background-color: rgba(255, 159, 64, 0.2); color: #ff9f40; }
        .stat-icon-refill.yes { background-color: rgba(25, 135, 84, 0.2); color: #198754; }
        .stat-icon-cancel.yes { background-color: rgba(25, 135, 84, 0.2); color: #198754; }
        .stat-icon-refill.no { background-color: rgba(220, 53, 69, 0.2); color: #dc3545; }
        .stat-icon-cancel.no { background-color: rgba(220, 53, 69, 0.2); color: #dc3545; }
        .stat-info { display: flex; flex-direction: column; }
        .stat-info strong { font-size: 0.9rem; color: #212529; font-weight: 600; }
        .stat-info span { font-size: 0.85rem; color: #6C757D; }
        .stat-info .yes { color: #198754; }
        .stat-info .no { color: #dc3545; }
        
        /* --- Scrolling Description ka CSS --- */
        .service-description { height: 120px; overflow: hidden; position: relative; background: rgba(0,0,0,0.02); border: 1px solid rgba(0,0,0,0.05); border-radius: 8px; padding: 0; }
        .service-description p { position: absolute; width: 100%; margin: 0; padding: 10px; box-sizing: border-box; transform: translateY(120px); animation: marquee-scroll 20s linear infinite; will-change: transform; color: #333; }
        .service-description:hover p { animation-play-state: paused; }
        @keyframes marquee-scroll { from { transform: translateY(120px); } to { transform: translateY(-100%); } }

        /* --- NAYA CSS: Platform Cards (YouTube, Instagram...) --- */
        .platform-grid {
            display: grid;
            grid-template-columns: 1fr 1fr; /* 2 columns */
            gap: 15px;
            margin-top: 15px;
        }
        @media (min-width: 768px) { .platform-grid { grid-template-columns: 1fr 1fr 1fr 1fr; } } /* 4 columns on desktop */

        .platform-card {
            background: var(--app-card);
            border: 1px solid #eee;
            border-radius: 12px;
            padding: 20px;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s ease;
            animation: fadeIn 0.5s ease;
        }
        .platform-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
        }

        .platform-card-icon {
            width: 50px;
            height: 50px;
            margin: 0 auto 15px auto;
            border-radius: 10px;
            background-color: rgba(0,0,0,0.05); /* Placeholder */
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .platform-card-icon img {
            width: 30px;
            height: 30px;
        }
        .platform-card-icon .placeholder-icon {
            font-size: 24px;
            color: var(--app-text-muted);
            font-weight: bold;
        }

        .platform-card-title {
            font-size: 1rem;
            font-weight: 600;
            color: var(--app-text);
        }

        /* NAYA: Back Button */
        #back-to-platforms-btn {
            background: var(--app-primary);
            color: white;
            border: none;
            padding: 10px 15px;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            margin-bottom: 15px;
            display: block;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
    </style>
    </head>
<body class="smm-app-theme"> 
    
    <div class="smm-app-container">