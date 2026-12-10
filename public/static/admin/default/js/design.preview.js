/**
 * 页面设计 - 预览（Web电脑端 / Web手机端 / 手机端）
 */
$(function () {
    $(document).on('click', '.preview-nav-switch-content .item', function () {
        var value = $(this).attr('data-value') || 'web-pc';
        $('.web-pc-content, .web-phone-content, .mobile-iframe-content').addClass('am-hide');
        if (value === 'web-phone') {
            $('.web-phone-content').removeClass('am-hide');
        } else if (value === 'mobile') {
            $('.mobile-iframe-content').removeClass('am-hide');
        } else {
            $('.web-pc-content').removeClass('am-hide');
        }
        $('.preview-nav-switch-content .item').removeClass('am-active');
        $(this).addClass('am-active');
    });
});
