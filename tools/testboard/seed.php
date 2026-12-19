<?php
// Seeds the local Aurum test board: style, forums, users, topics, posts, poll.
define('IN_PHPBB', true);
define('ADMIN_START', true);
$phpbb_root_path = __DIR__ . '/board/';
$phpEx = 'php';
chdir($phpbb_root_path);
require $phpbb_root_path . 'common.php';
require $phpbb_root_path . 'includes/functions_admin.php';
require $phpbb_root_path . 'includes/functions_posting.php';
require $phpbb_root_path . 'includes/functions_user.php';
require $phpbb_root_path . 'includes/functions_acp.php';
require $phpbb_root_path . 'includes/acp/acp_forums.php';

$user->session_begin(false);
$auth->acl($user->data);
$user->setup('acp/common');

// --- style
$sql = 'SELECT style_id FROM ' . STYLES_TABLE . " WHERE style_path = 'aurum'";
$style_id = (int) $db->sql_fetchfield('style_id', false, $db->sql_query($sql));
if (!$style_id) {
	$db->sql_query('INSERT INTO ' . STYLES_TABLE . ' ' . $db->sql_build_array('INSERT', [
		'style_name' => 'Aurum', 'style_copyright' => '© 2026 Beyondchat Team', 'style_active' => 1,
		'style_path' => 'aurum', 'bbcode_bitfield' => 'kNg=', 'style_parent_id' => 0, 'style_parent_tree' => '',
	]));
	$style_id = (int) $db->sql_nextid();
}
$config->set('default_style', $style_id);
$db->sql_query('UPDATE ' . USERS_TABLE . " SET user_style = $style_id");

// --- admin login as user 2
$sql = 'SELECT * FROM ' . USERS_TABLE . ' WHERE user_id = 2';
$user->data = array_merge($user->data, $db->sql_fetchrow($db->sql_query($sql)));
$auth->acl($user->data);

// --- users
$names = ['Aurelia', 'Brutus_Max', 'Cleo', 'Dmitri Volkov', 'Évangéline', '李小龙'];
$uids = [];
foreach ($names as $n) {
	$id = (int) $db->sql_fetchfield('user_id', false, $db->sql_query('SELECT user_id FROM ' . USERS_TABLE . " WHERE username_clean = '" . $db->sql_escape(utf8_clean_string($n)) . "'"));
	if (!$id) {
		$id = user_add([
			'username' => $n, 'user_password' => phpbb_hash('seedpass-' . md5($n)), 'user_email' => strtolower(preg_replace('/\W/', '', md5($n))) . '@example.test',
			'group_id' => 2, 'user_type' => USER_NORMAL, 'user_lang' => 'en', 'user_style' => $style_id, 'user_regdate' => time() - 86400 * 300,
		]);
	}
	$uids[] = $id;
}
// one moderator in the global moderators group (colour)
group_user_add(4, [$uids[1]], false, false, true);

// --- forums
$acp = new acp_forums();
$acp->parent_id = 0;
function mkforum($acp, $parent, $name, $desc, $type = FORUM_POST)
{
	global $db;
	$id = (int) $db->sql_fetchfield('forum_id', false, $db->sql_query('SELECT forum_id FROM ' . FORUMS_TABLE . " WHERE forum_name = '" . $db->sql_escape($name) . "'"));
	if ($id) return $id;
	$data = [
		'parent_id' => $parent, 'forum_type' => $type, 'forum_status' => ITEM_UNLOCKED, 'forum_name' => $name,
		'forum_desc' => $desc, 'forum_desc_bitfield' => '', 'forum_desc_options' => 7, 'forum_desc_uid' => '',
		'forum_link' => $type == FORUM_LINK ? 'https://www.phpbb.com/' : '', 'forum_password' => '', 'forum_style' => 0, 'forum_image' => '',
		'forum_rules' => '', 'forum_rules_link' => '', 'forum_rules_bitfield' => '', 'forum_rules_options' => 7, 'forum_rules_uid' => '',
		'forum_topics_per_page' => 0, 'enable_indexing' => true, 'enable_icons' => true, 'enable_prune' => false,
		'enable_post_review' => true, 'enable_quick_reply' => true, 'enable_shadow_prune' => false, 'prune_days' => 7, 'prune_viewed' => 7,
		'prune_freq' => 1, 'prune_shadow_days' => 7, 'prune_shadow_freq' => 1, 'forum_flags' => 32, 'forum_options' => 0,
		'display_on_index' => true, 'display_subforum_list' => true, 'display_subforum_limit' => false, 'forum_parents' => '',
		'show_active' => true, 'forum_password_confirm' => '', 'forum_password_unset' => false, 'forum_link_track' => false, 'prune_old_polls' => false, 'prune_announce' => false, 'prune_sticky' => false,
	];
	$errors = $acp->update_forum_data($data);
	if ($errors) { var_dump($errors); exit(1); }
	$id = (int) $data['forum_id'];
	// copy permissions from forum 2
	copy_forum_permissions(2, [$id], false, false);
	return $id;
}
$c1 = mkforum($acp, 0, 'Community', '', FORUM_CAT);
$f_news = mkforum($acp, $c1, 'Announcements & News', 'Official news from the team. Read this first.');
$f_gen = mkforum($acp, $c1, 'General Discussion', 'Talk about anything. Be nice.');
$f_sub = mkforum($acp, $f_gen, 'Off-topic lounge', 'Random chatter');
$f_sub2 = mkforum($acp, $f_gen, 'Introductions', '');
$c2 = mkforum($acp, 0, 'Support & Development', '', FORUM_CAT);
$f_help = mkforum($acp, $c2, 'Help Desk', 'Questions about the board, styles and extensions. A really long description to test wrapping across multiple lines when the forum description is much longer than the available width of the row in a narrow layout.');
$f_link = mkforum($acp, $c2, 'phpBB.com', 'External link forum', FORUM_LINK);
$f_empty = mkforum($acp, $c2, 'Empty forum', 'Nothing here yet');

// --- posts
function mkpost($forum, $subject, $text, $uid, $topic_id = 0, $poll = [], $type = POST_NORMAL)
{
	global $db, $user, $auth;
	$row = $db->sql_fetchrow($db->sql_query('SELECT * FROM ' . USERS_TABLE . ' WHERE user_id = ' . (int) $uid));
	$user->data = array_merge($user->data, $row);
	$user->ip = '127.0.0.1';
	$auth->acl($user->data);
	$uid_bb = $bitfield = $options = '';
	generate_text_for_storage($text, $uid_bb, $bitfield, $options, true, true, true);
	$data = [
		'forum_id' => $forum, 'topic_id' => $topic_id, 'icon_id' => 0, 'enable_bbcode' => true, 'enable_smilies' => true,
		'enable_urls' => true, 'enable_sig' => true, 'message' => $text, 'message_md5' => md5($text), 'bbcode_bitfield' => $bitfield,
		'bbcode_uid' => $uid_bb, 'post_edit_locked' => 0, 'topic_title' => $subject, 'notify_set' => false, 'notify' => false,
		'post_time' => 0, 'forum_name' => '', 'enable_indexing' => true, 'force_approved_state' => true, 'force_visibility' => true,
	];
	$mode = $topic_id ? 'reply' : 'post';
	submit_post($mode, $subject, $row['username'], $type, $poll, $data);
	return (int) $data['topic_id'];
}
$exists = (int) $db->sql_fetchfield('c', false, $db->sql_query('SELECT COUNT(*) AS c FROM ' . TOPICS_TABLE));
if ($exists < 3) {
	mkpost($f_news, 'Welcome to Aurum', "[b]Hello everyone![/b]\n\nThis board runs the [i]Aurum[/i] style.\n\n[quote=\"Aurelia\"]Quoted text with a [url=https://example.com]link[/url].[/quote]\n\n[code]<?php echo 'code block with a very long line that should scroll horizontally instead of overflowing the post container on small screens ok';[/code]\n\n[list]\n[*]One\n[*]Two\n[/list]\n:) :D", 2, 0, [], POST_ANNOUNCE);
	$t = mkpost($f_gen, 'What is your favourite colour scheme?', 'Dark or light? Vote below.', $uids[0], 0, [
		'poll_title' => 'Which scheme do you use?', 'poll_option_text' => "Dark\nLight\nSystem", 'poll_options' => ['Dark', 'Light', 'System'],
		'poll_max_options' => 1, 'poll_length' => 0, 'poll_vote_change' => 1, 'poll_start' => time(),
		'enable_bbcode' => true, 'enable_urls' => true, 'enable_smilies' => true, 'img_status' => true,
	]);
	for ($i = 0; $i < 14; $i++) {
		mkpost($f_gen, 'Re: What is your favourite colour scheme?', "Reply number $i from me. [color=#AA0000]Red text[/color] and [color=#000000]black text[/color].", $uids[$i % count($uids)], $t);
	}
	mkpost($f_gen, 'Pinned: board rules', 'Be excellent to each other.', 2, 0, [], POST_STICKY);
	for ($i = 1; $i <= 30; $i++) {
		mkpost($f_gen, "Topic number $i with a reasonably long title to test truncation behaviour", "Body of topic $i.", $uids[$i % count($uids)]);
	}
	mkpost($f_sub, 'Lounge chat', 'Hi', $uids[2]);
	mkpost($f_help, 'Supercalifragilisticexpialidocious_unbroken_title_without_any_spaces_at_all_to_test_overflow_handling', 'Long word test: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', $uids[3]);
	mkpost($f_help, '<script>alert(1)</script> XSS "title" test', 'Text with <b>html</b> & entities &amp; "quotes"', $uids[4]);
}
echo "seeded style=$style_id\n";
